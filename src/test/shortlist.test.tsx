import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { SHORTLIST_ITEMS, SHORTLIST_SHOPPING } from '../data/shortlist';
import { STORAGE_KEYS } from '../lib/storage';

describe('Шорт-лист вечеринки', () => {
  it('показывает выбранное меню, сводку, фото и открывает рецепт из шорт-листа', async () => {
    const user = userEvent.setup();
    render(<App />);
    const section = document.getElementById('shortlist') as HTMLElement;
    const scope = within(section);

    expect(scope.getByRole('heading', { name: 'Наш шорт-лист' })).toBeInTheDocument();
    const summary = scope.getByLabelText('Коротко о шорт-листе');
    expect(within(summary).getByText('100')).toBeInTheDocument();
    expect(within(summary).getByText('66')).toBeInTheDocument();
    expect(within(summary).getByText('16')).toBeInTheDocument();
    expect(within(summary).getByText('18')).toBeInTheDocument();

    for (const item of SHORTLIST_ITEMS) {
      expect(scope.getByRole('heading', { name: item.nameRu })).toBeInTheDocument();
    }
    expect(scope.queryByText('Айриш кофе')).not.toBeInTheDocument();
    expect(scope.queryByText('Пиклбэк')).not.toBeInTheDocument();
    expect(scope.queryByText(/девоч|мальчик/i)).not.toBeInTheDocument();
    for (const label of ['Цитрусовый', 'Фруктовый', 'Травяной', 'Пряный', 'Горький']) {
      expect(scope.getByText(label)).toBeInTheDocument();
    }
    expect(scope.getAllByText(/Простой хайбол без карточки IBA/)).toHaveLength(2);
    expect(scope.getByText('Блю Лагун')).toBeInTheDocument();
    expect(scope.getByRole('heading', { name: 'Куда уходит алкоголь' })).toBeInTheDocument();

    const images = scope.getAllByRole('img');
    expect(images).toHaveLength(SHORTLIST_ITEMS.length);
    for (const item of SHORTLIST_ITEMS) {
      expect(scope.getByAltText(`Коктейль ${item.nameRu}`)).toBeInTheDocument();
    }
    expect(scope.getByAltText('Коктейль Виски-кола')).toHaveAttribute(
      'src',
      './images/shortlist/whiskey-cola.webp',
    );
    expect(scope.getByAltText('Коктейль Блю Лагун')).toHaveAttribute(
      'src',
      './images/shortlist/blue-lagoon.jpg',
    );

    await user.click(
      scope.getByRole('button', { name: 'Открыть рецепт из шорт-листа «Негрони»' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Негрони' });
    expect(within(dialog).getByText('30 мл джина')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Закрыть рецепт' }));
    expect(
      scope.getByRole('button', { name: 'Открыть рецепт из шорт-листа «Камикадзе»' }),
    ).toBeInTheDocument();
  });

  it('отмечает покупки галочками, сохраняет и сбрасывает отметки', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const panel = () => within(document.getElementById('shortlist-shopping') as HTMLElement);
    const total = SHORTLIST_SHOPPING.length;

    expect(panel().getByRole('heading', { name: 'Что купить и заказать' })).toBeInTheDocument();
    expect(panel().getByText(`0 из ${total} отмечено`)).toBeInTheDocument();
    const campari = panel().getByRole('checkbox', { name: /Кампари/ });
    expect(campari).not.toBeChecked();

    await user.click(campari);
    expect(campari).toBeChecked();
    expect(panel().getByText(`1 из ${total} отмечено`)).toBeInTheDocument();
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.shortlistShopping)).toContain(
        'alcohol:campari',
      );
    });

    const cola = panel().getByRole('checkbox', { name: /Кола/ });
    await user.click(cola);
    expect(panel().getByText(`2 из ${total} отмечено`)).toBeInTheDocument();
    await user.click(campari);
    expect(campari).not.toBeChecked();
    expect(panel().getByText(`1 из ${total} отмечено`)).toBeInTheDocument();

    unmount();
    render(<App />);
    const next = within(document.getElementById('shortlist-shopping') as HTMLElement);
    const colaAfter = next.getByRole('checkbox', { name: /Кола/ });
    expect(colaAfter).toBeChecked();
    expect(next.getByRole('checkbox', { name: /Кампари/ })).not.toBeChecked();

    await user.click(next.getByRole('button', { name: 'Сбросить отметки' }));
    expect(colaAfter).not.toBeChecked();
    expect(next.getByText(`0 из ${total} отмечено`)).toBeInTheDocument();
  });

  it('показывает все категории и позиции списка покупок к шорт-листу', () => {
    render(<App />);
    const panel = within(document.getElementById('shortlist-shopping') as HTMLElement);
    expect(panel.getByRole('heading', { name: 'Алкоголь' })).toBeInTheDocument();
    expect(panel.getByRole('heading', { name: 'Соки и напитки' })).toBeInTheDocument();
    expect(panel.getByRole('heading', { name: 'Фрукты и лёд' })).toBeInTheDocument();
    for (const item of SHORTLIST_SHOPPING) {
      const escaped = item.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      expect(
        panel.getByRole('checkbox', { name: new RegExp(escaped) }),
      ).toBeInTheDocument();
    }
  });
});
