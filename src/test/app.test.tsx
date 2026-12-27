import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import {
  encodeVote,
  profileKeyForName,
  STORAGE_KEYS,
} from '../lib/storage';

async function saveProfileName(user: ReturnType<typeof userEvent.setup>, name: string) {
  const opener = screen.getByRole('button', {
    name: /Ввести имя|Профиль: .* Изменить имя/,
  });
  await user.click(opener);
  const input = await screen.findByLabelText('Ваше имя');
  await user.clear(input);
  if (name) await user.type(input, name);
  await user.click(screen.getByRole('button', { name: 'Сохранить имя' }));
}

function resultsLine(): string {
  return (
    document.querySelector('.results-bar p')?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
  );
}

describe('Профиль и лайки', () => {
  it('требует имя перед первым лайком и подписывает им коктейли и напитки', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(screen.getByRole('button', { name: 'Ввести имя' })).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Чёрный русский»' }),
    );
    expect(
      await screen.findByRole('dialog', { name: 'Как вас зовут?' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Чёрный русский»' }),
    ).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'Сохранить имя и лайкнуть' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Введите имя, чтобы поставить лайк.');

    await user.type(screen.getByLabelText('Ваше имя'), 'Гость');
    await user.click(screen.getByRole('button', { name: 'Сохранить имя и лайкнуть' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Имя «Гость» зарезервировано');

    await user.clear(screen.getByLabelText('Ваше имя'));
    await user.type(screen.getByLabelText('Ваше имя'), 'Аня');
    await user.click(screen.getByRole('button', { name: 'Сохранить имя и лайкнуть' }));

    expect(
      await screen.findByRole('button', { name: 'Профиль: Аня. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Лайкнули:/)).toHaveTextContent('Лайкнули: Аня');
    expect(screen.getByText(/1 коктейль · 0 напитков в избранном/)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк напитку Текила' }),
    );
    expect(screen.getByText(/1 коктейль · 1 напиток в избранном/)).toBeInTheDocument();
    expect(screen.getByText(/Нравится:/)).toHaveTextContent('Нравится: Аня');

    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.profiles)).toContain('Аня');
    });

    unmount();
    render(<App />);

    expect(
      await screen.findByRole('button', { name: 'Профиль: Аня. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с напитка Текила' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Лайкнули:/)).toHaveTextContent('Лайкнули: Аня');
    expect(screen.getByText(/Нравится:/)).toHaveTextContent('Нравится: Аня');
  });

  it('ведёт независимые профили на одном устройстве', async () => {
    const user = userEvent.setup();
    render(<App />);

    await saveProfileName(user, 'Аня');
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Чёрный русский»' }),
    );

    await saveProfileName(user, 'Боря');
    expect(
      await screen.findByRole('button', { name: 'Профиль: Боря. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Чёрный русский»' }),
    ).toHaveAttribute('aria-pressed', 'false');
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Маргарита»' }),
    );

    await saveProfileName(user, 'Аня');
    expect(
      await screen.findByRole('button', { name: 'Профиль: Аня. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Маргарита»' }),
    ).toHaveAttribute('aria-pressed', 'false');

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.profiles) ?? '{}');
    expect(stored[profileKeyForName('Аня')].likedRecipes).toEqual(['black-russian']);
    expect(stored[profileKeyForName('Боря')].likedRecipes).toEqual(['margarita']);
  });

  it('показывает общий счётчик лайков с нескольких профилей', async () => {
    const user = userEvent.setup();
    render(<App />);

    await saveProfileName(user, 'Аня');
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Негрони»' }),
    );
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Негрони»' }),
    ).toHaveTextContent('1');

    await saveProfileName(user, 'Боря');
    expect(
      await screen.findByRole('button', { name: 'Профиль: Боря. Изменить имя' }),
    ).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Негрони»' }),
    );
    const likedByBoth = screen.getByRole('button', {
      name: 'Убрать лайк с коктейля «Негрони»',
    });
    expect(likedByBoth).toHaveTextContent('2');
    expect(screen.getByText(/Лайкнули:/)).toHaveTextContent('Лайкнули: Аня, Боря');
  });
});

describe('Тема оформления', () => {
  it('переключает светлую тему и запоминает выбор после перезагрузки', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('button', { name: 'Включить светлую тему' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Включить светлую тему' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe('light');

    unmount();
    render(<App />);

    expect(
      await screen.findByRole('button', { name: 'Включить тёмную тему' }),
    ).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Включить тёмную тему' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe('dark');
  });
});

describe('Каталог коктейлей', () => {
  it('фильтрует по алкоголю, полке и поиску, показывает рецепты Ягера и пустой поиск', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(resultsLine()).toBe('Показано 55 из 55');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Новый год со вкусом',
    );

    await user.click(screen.getByRole('button', { name: /^Текила/ }));
    expect(resultsLine()).toBe('Показано 7 из 55');
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Маргарита»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Текила-шот «Соль и лайм»»' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Негрони»' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Ягер/ }));
    expect(resultsLine()).toBe('Показано 7 из 55');
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-тоник»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-сауэр»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-апельсин»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-шот «Айс»»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-шот «Мята»»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-шот «Оберфёрстер»»' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Негрони»' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Открыть рецепт «Ягер-тоник»' }));
    const authorDialog = await screen.findByRole('dialog', { name: 'Ягер-тоник' });
    expect(
      within(authorDialog).getByText('Авторский рецепт проекта · вне каталога IBA'),
    ).toBeInTheDocument();
    expect(within(authorDialog).getByText('50 мл Ягермейстера')).toBeInTheDocument();
    expect(within(authorDialog).getByText('150 мл тоника')).toBeInTheDocument();
    expect(
      within(authorDialog).queryByRole('link', { name: /Открыть оригинал на IBA World/ }),
    ).not.toBeInTheDocument();
    await user.click(within(authorDialog).getByRole('button', { name: 'Закрыть рецепт' }));

    await user.click(screen.getByRole('button', { name: 'Сбросить фильтры' }));
    expect(resultsLine()).toBe('Показано 55 из 55');

    await user.click(screen.getByRole('button', { name: /^Только из вашей полки/ }));
    expect(resultsLine()).toBe('Показано 24 из 55');
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Московский мул»' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Негрони»' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Сбросить фильтры' }));
    expect(resultsLine()).toBe('Показано 55 из 55');

    const search = screen.getByLabelText('Поиск по коктейлям и ингредиентам');
    await user.type(search, 'базилик');
    expect(resultsLine()).toBe('Показано 1 из 55');
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Джин-базилик смэш»' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Очистить поиск' }));
    expect(resultsLine()).toBe('Показано 55 из 55');

    await user.type(search, 'несуществующий коктейль');
    expect(resultsLine()).toBe('Ничего не найдено');
    expect(screen.getByText('Ничего не нашлось')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Сбросить фильтры' }));
    expect(resultsLine()).toBe('Показано 55 из 55');
  });

  it('фильтрует шоты, открывает карточку фирменного шота и сбрасывает фильтр', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(resultsLine()).toBe('Показано 55 из 55');
    await user.click(screen.getByRole('button', { name: /^Шоты/ }));
    expect(resultsLine()).toBe('Показано 8 из 55');
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-шот «Айс»»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Текила-шот «Соль и лайм»»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Водка-шот с лимоном»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Джин-шот «Медовый лимон»»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Шот «Ананасовый перевёртыш»»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягербомб»' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Б-52»' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Ещё 9 шотов откроются/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Маргарита»' }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Открыть рецепт «Ягер-шот «Айс»»' }),
    );
    const shotDialog = await screen.findByRole('dialog', { name: 'Ягер-шот «Айс»' });
    expect(
      within(shotDialog).getByText('Фирменный шот Jägermeister · вне каталога IBA'),
    ).toBeInTheDocument();
    expect(within(shotDialog).getByText('20 мл ледяного Ягермейстера')).toBeInTheDocument();
    expect(within(shotDialog).getByText('Рецепт и фото: Jägermeister')).toBeInTheDocument();
    expect(within(shotDialog).getByText('Рюмка для шотов (стопка)')).toBeInTheDocument();
    expect(
      within(shotDialog).queryByRole('link', { name: /Открыть оригинал на IBA World/ }),
    ).not.toBeInTheDocument();
    await user.click(within(shotDialog).getByRole('button', { name: 'Закрыть рецепт' }));

    await user.click(
      screen.getByRole('button', { name: 'Открыть рецепт «Джин-шот «Медовый лимон»»' }),
    );
    const ginDialog = await screen.findByRole('dialog', { name: 'Джин-шот «Медовый лимон»' });
    expect(
      within(ginDialog).getByText('Авторский шот проекта · вне каталога IBA'),
    ).toBeInTheDocument();
    expect(within(ginDialog).getByText('30 мл джина')).toBeInTheDocument();
    await user.click(within(ginDialog).getByRole('button', { name: 'Закрыть рецепт' }));

    await user.click(screen.getByRole('button', { name: 'Сбросить фильтры' }));
    expect(resultsLine()).toBe('Показано 55 из 55');
  });

  it('скрывает шоты с докупным алкоголем и открывает их после добавления бутылок', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /^Шоты/ }));
    expect(resultsLine()).toBe('Показано 8 из 55');
    expect(screen.queryByRole('button', { name: 'Открыть рецепт «Б-52»' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Открыть рецепт «Камикадзе»' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/Ещё 9 шотов откроются/).length).toBeGreaterThan(0);

    for (const name of ['Кофейный ликёр', 'Айриш крим', 'Трипл-сек']) {
      await user.click(screen.getByRole('button', { name: 'Добавить ещё алкоголь' }));
      await user.type(screen.getByLabelText('Название'), name);
      await user.click(screen.getByRole('button', { name: 'Добавить на полку' }));
      expect(await screen.findByRole('button', { name: `Поставить лайк напитку ${name}` })).toBeInTheDocument();
    }

    // Кофейный ликёр + айриш крим + трипл-сек открывают 5 шотов.
    expect(resultsLine()).toBe('Показано 13 из 60');
    expect(screen.getByRole('button', { name: 'Открыть рецепт «Б-52»' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Открыть рецепт «Камикадзе»' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Открыть рецепт «Блоу-джоб»' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Открыть рецепт «Бэби Гиннесс»' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Открыть рецепт «Шот «Овсяное печенье»»' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Открыть рецепт «Пиклбэк»' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/Ещё 4 шота откроются/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Открыть рецепт «Б-52»' }));
    const b52Dialog = await screen.findByRole('dialog', { name: 'Б-52' });
    expect(within(b52Dialog).getByText('Классический шот · вне каталога IBA')).toBeInTheDocument();
    expect(within(b52Dialog).getByText('Крепкий алкоголь уже есть')).toBeInTheDocument();
    expect(within(b52Dialog).queryByText('Что докупить из алкоголя')).not.toBeInTheDocument();
  });

  it('открывает рецепт, показывает состав и закрывает окно', async () => {
    const user = userEvent.setup();
    render(<App />);
    await saveProfileName(user, 'Аня');

    await user.click(
      screen.getByRole('button', { name: 'Открыть рецепт «Чёрный русский»' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Чёрный русский' });
    expect(within(dialog).getByText('50 мл водки')).toBeInTheDocument();
    expect(within(dialog).getByText('20 мл кофейного ликёра')).toBeInTheDocument();
    expect(within(dialog).getByText('Что докупить из алкоголя')).toBeInTheDocument();
    expect(within(dialog).getByText('Кофейный ликёр.')).toBeInTheDocument();
    expect(within(dialog).getByText('Пока никто не лайкнул')).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /Открыть оригинал на IBA World/ })).toHaveAttribute(
      'href',
      'https://iba-world.com/iba-cocktail/black-russian/',
    );

    await user.click(
      within(dialog).getByRole('button', {
        name: 'Поставить лайк коктейлю «Чёрный русский»',
      }),
    );
    expect(
      within(dialog).getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»' }),
    ).toHaveTextContent('1');
    expect(within(dialog).getByText(/Лайкнули:/)).toHaveTextContent('Лайкнули: Аня');

    await user.click(within(dialog).getByRole('button', { name: 'Закрыть рецепт' }));
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: 'Чёрный русский' }),
      ).not.toBeInTheDocument();
    });
  });

  it('собирает список покупок по лайкам и убирает купленное', async () => {
    const user = userEvent.setup();
    render(<App />);
    await saveProfileName(user, 'Аня');
    const shopping = () => within(document.getElementById('shopping-list') as HTMLElement);

    expect(
      shopping().getByRole('heading', { name: 'Что докупить' }),
    ).toBeInTheDocument();
    expect(shopping().getByText('Список покупок по лайкам')).toBeInTheDocument();
    expect(shopping().getByText(/Поставьте лайк коктейлю/)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Негрони»' }),
    );
    expect(shopping().getByText('Кампари')).toBeInTheDocument();
    expect(shopping().getByText('Красный сладкий вермут')).toBeInTheDocument();
    expect(shopping().getAllByText(/Для коктейля: Негрони/)).toHaveLength(2);

    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк коктейлю «Чёрный русский»' }),
    );
    expect(shopping().getByText('Кофейный ликёр')).toBeInTheDocument();
    expect(shopping().getByText(/Нужно докупить/)).toHaveTextContent('3 позиции');

    await user.click(screen.getByRole('button', { name: 'Добавить ещё алкоголь' }));
    await user.type(screen.getByLabelText('Название'), 'Кофейный ликёр');
    await user.click(screen.getByRole('button', { name: 'Добавить на полку' }));
    await waitFor(() =>
      expect(shopping().queryByText('Кофейный ликёр')).not.toBeInTheDocument(),
    );
    expect(shopping().getByText('Кампари')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Негрони»' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»' }),
    );
    expect(shopping().getByText(/Поставьте лайк коктейлю/)).toBeInTheDocument();
  });

  it('открывает рецепт без лишних покупок и показывает подсказку про полку', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole('button', { name: 'Открыть рецепт «Московский мул»' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Московский мул' });
    expect(within(dialog).getByText('Крепкий алкоголь уже есть')).toBeInTheDocument();
    expect(within(dialog).getByText('45 мл водки Smirnoff')).toBeInTheDocument();
    expect(within(dialog).getByText('Долька лайма.')).toBeInTheDocument();
    expect(within(dialog).getByText('Медная кружка для мула')).toBeInTheDocument();
  });
});

describe('Калькулятор и приборы', () => {
  it('пересчитывает алкоголь и лёд при изменении гостей, плана, типа льда и запаса', async () => {
    const user = userEvent.setup();
    render(<App />);
    const calculator = document.getElementById('calculator') as HTMLElement;
    const scope = within(calculator);

    expect(scope.getByText('633 мл')).toBeInTheDocument();
    expect(scope.getByText('243 мл')).toBeInTheDocument();
    expect(scope.getByText('6,8 кг')).toBeInTheDocument();
    expect(scope.getByText('≈ 4 пакета по 2 кг')).toBeInTheDocument();

    const plusGuests = scope.getByRole('button', { name: 'Увеличить: Гостей' });
    await user.click(plusGuests);
    await user.click(plusGuests);
    expect(scope.getByRole('spinbutton', { name: 'Гостей' })).toHaveValue(8);
    expect(scope.getByText('475 мл')).toBeInTheDocument();
    expect(scope.getByText('7,9 кг')).toBeInTheDocument();
    expect(scope.getByText('≈ 4 пакета по 2 кг')).toBeInTheDocument();

    await user.click(scope.getByRole('button', { name: /Краш/ }));
    expect(scope.getByText('9,9 кг')).toBeInTheDocument();
    expect(scope.getByText('≈ 5 пакетов по 2 кг')).toBeInTheDocument();

    await user.click(
      scope.getByRole('checkbox', { name: /Охладить бутылки в ведре/ }),
    );
    expect(scope.getByText('6,3 кг')).toBeInTheDocument();
    expect(scope.getByText('охлаждение выключено')).toBeInTheDocument();

    await user.click(scope.getByText('Уточнить бутылки, объём и крепость'));
    const tequilaVolume = scope.getByLabelText('Текила: объём бутылки в миллилитрах');
    await user.clear(tequilaVolume);
    await user.type(tequilaVolume, '500');
    expect(scope.getByText('425 мл')).toBeInTheDocument();

    await user.click(scope.getByRole('button', { name: /Вернуть объёмы из переписки/ }));
    expect(scope.getByText('475 мл')).toBeInTheDocument();

    await user.click(scope.getByRole('button', { name: 'Увеличить: Коктейлей на человека' }));
    expect(scope.getByRole('spinbutton', { name: 'Коктейлей на человека' })).toHaveValue(4);
    expect(scope.getByText(/На вечер по плану нужно 1,6 л/)).toBeInTheDocument();
  });

  it('сохраняет чек-лист приборов и сбрасывает отметки', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    const tools = document.getElementById('tools') as HTMLElement;
    const scope = within(tools);

    expect(scope.getByText('0 из 10 под рукой')).toBeInTheDocument();
    const shaker = scope.getByRole('checkbox', { name: /Шейкер/ });
    await user.click(shaker);
    expect(shaker).toBeChecked();
    expect(scope.getByText('1 из 10 под рукой')).toBeInTheDocument();
    expect(
      scope.getByRole('checkbox', { name: /Джиггер или мерный стакан/ }),
    ).not.toBeChecked();
    expect(scope.getByText('Коктейльный бокал / купе')).toBeInTheDocument();
    expect(scope.getAllByText('1 рецепт', { selector: 'small' }).length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.tools)).toContain('shaker');
    });

    unmount();
    render(<App />);
    const nextTools = within(document.getElementById('tools') as HTMLElement);
    expect(await nextTools.findByText('1 из 10 под рукой')).toBeInTheDocument();
    expect(nextTools.getByRole('checkbox', { name: /Шейкер/ })).toBeChecked();

    await user.click(nextTools.getByRole('button', { name: 'Сбросить отметки' }));
    expect(nextTools.getByText('0 из 10 под рукой')).toBeInTheDocument();
    expect(nextTools.getByRole('checkbox', { name: /Шейкер/ })).not.toBeChecked();
  });

  it('добавляет свой алкоголь на полку, учитывает его в расчётах и позволяет убрать', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await saveProfileName(user, 'Аня');

    await user.click(screen.getByRole('button', { name: 'Добавить ещё алкоголь' }));
    expect(
      screen.getByRole('heading', { name: 'Что ещё есть из алкоголя?' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Добавить на полку' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Введите название напитка.');

    await user.type(screen.getByLabelText('Название'), 'Ром');
    expect(screen.getByLabelText('Крепость, %')).toHaveValue(40);
    await user.click(screen.getByRole('button', { name: 'Добавить на полку' }));

    expect(
      await screen.findByRole('button', { name: 'Поставить лайк напитку Ром' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Ваша полка/ })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Ром добавлен на полку и в расчёт.');
    expect(resultsLine()).toBe('Показано 62 из 62');
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Дайкири»' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Открыть рецепт «Куба Либре»' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Кайпиринья»' }),
    ).not.toBeInTheDocument();

    const calculator = within(document.getElementById('calculator') as HTMLElement);
    expect(calculator.getByText('750 мл')).toBeInTheDocument();
    expect(calculator.getByText('290 мл')).toBeInTheDocument();
    expect(screen.getByText('1,74 л')).toBeInTheDocument();
    expect(calculator.getByText('7,6 кг')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Поставить лайк напитку Ром' }));
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с напитка Ром' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Нравится:/)).toHaveTextContent('Нравится: Аня');

    await user.click(calculator.getByText('Уточнить бутылки, объём и крепость'));
    const customVolume = calculator.getByLabelText('Ром: объём бутылки в миллилитрах');
    await user.clear(customVolume);
    await user.type(customVolume, '1000');
    expect(calculator.getByText('800 мл')).toBeInTheDocument();

    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.party)).toContain('Ром');
    });

    unmount();
    render(<App />);
    expect(
      await screen.findByRole('button', { name: 'Убрать лайк с напитка Ром' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Нравится:/)).toHaveTextContent('Нравится: Аня');

    const nextCalculator = within(document.getElementById('calculator') as HTMLElement);
    expect(nextCalculator.getByText('800 мл')).toBeInTheDocument();
    await user.click(nextCalculator.getByText('Уточнить бутылки, объём и крепость'));
    await user.click(nextCalculator.getByRole('button', { name: 'Убрать Ром с полки' }));

    expect(
      screen.queryByRole('button', { name: /лайк.*напитк.*Ром/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Открыть рецепт «Дайкири»' }),
    ).not.toBeInTheDocument();
    expect(resultsLine()).toBe('Показано 55 из 55');
    expect(nextCalculator.getByText('633 мл')).toBeInTheDocument();
  });
});

describe('Обмен выбором между друзьями', () => {
  it('импортирует выбор из ссылки и объединяет голоса с существующим профилем', async () => {
    const existing = {
      [profileKeyForName('Аня')]: {
        name: 'Аня',
        likedRecipes: ['black-russian'],
        likedSpirits: ['vodka'],
      },
    };
    window.localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(existing));
    const vote = encodeVote({
      name: 'Аня',
      likedRecipes: ['margarita', 'black-russian'],
      likedSpirits: ['tequila', 'vodka'],
    });
    window.history.replaceState(null, '', `/#vote=${vote}`);

    render(<App />);

    expect(
      await screen.findByRole('button', { name: 'Профиль: Аня. Изменить имя' }),
    ).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Выбор пользователя Аня добавлен. Можно ставить лайки дальше!',
    );
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Маргарита»' }),
    ).toHaveTextContent('1');
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»' }),
    ).toHaveTextContent('1');
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с напитка Текила' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Лайкнули:/)).toHaveLength(2);
    for (const line of screen.getAllByText(/Лайкнули:/)) {
      expect(line).toHaveTextContent('Лайкнули: Аня');
    }
    expect(screen.getAllByText(/Нравится:/)).toHaveLength(2);
    for (const line of screen.getAllByText(/Нравится:/)) {
      expect(line).toHaveTextContent('Нравится: Аня');
    }
    expect(window.location.hash).toBe('');

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.profiles) ?? '{}');
    expect(stored[profileKeyForName('Аня')].likedRecipes).toEqual([
      'black-russian',
      'margarita',
    ]);
  });

  it('сообщает о повреждённой ссылке и не ломает сайт', async () => {
    window.history.replaceState(null, '', '/#vote=broken-link');
    render(<App />);
    expect(await screen.findByRole('status')).toHaveTextContent(/Ссылка с выбором повреждена/);
    expect(resultsLine()).toBe('Показано 55 из 55');
  });

  it('копирует ссылку с выбором по кнопке «Поделиться выбором»', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    render(<App />);

    expect(screen.queryByRole('button', { name: 'Поделиться выбором' })).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк напитку Джин' }),
    );
    const nameDialog = await screen.findByRole('dialog', { name: 'Как вас зовут?' });
    await user.type(within(nameDialog).getByLabelText('Ваше имя'), 'Аня');
    await user.click(
      within(nameDialog).getByRole('button', { name: 'Сохранить имя и лайкнуть' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Убрать лайк с напитка Джин' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Поделиться выбором' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const url = writeText.mock.calls[0][0] as string;
    expect(url).toMatch(/#vote=[A-Za-z0-9_-]+$/);
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Ссылка с вашим выбором скопирована',
    );
  });
});
