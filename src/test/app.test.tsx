import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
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

async function openShortlistRecipe(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await user.click(
    screen.getByRole('button', { name: `Открыть рецепт из шорт-листа «${name}»` }),
  );
  return screen.findByRole('dialog', { name });
}

describe('Профиль и лайки', () => {
  it('требует имя перед первым лайком, подписывает лайки и сохраняет их после перезагрузки', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(screen.getByRole('button', { name: 'Ввести имя' })).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк напитку Текила' }),
    );
    expect(
      await screen.findByRole('dialog', { name: 'Как вас зовут?' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Поставить лайк напитку Текила' }),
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
      screen.getByRole('button', { name: 'Убрать лайк с напитка Текила' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Нравится:/)).toHaveTextContent('Нравится: Аня');

    const sunriseDialog = await openShortlistRecipe(user, 'Текила-санрайз');
    await user.click(
      within(sunriseDialog).getByRole('button', {
        name: 'Поставить лайк коктейлю «Текила-санрайз»',
      }),
    );
    expect(
      within(sunriseDialog).getByRole('button', {
        name: 'Убрать лайк с коктейля «Текила-санрайз»',
      }),
    ).toHaveTextContent('1');
    expect(within(sunriseDialog).getByText(/Лайкнули:/)).toHaveTextContent(
      'Лайкнули: Аня',
    );
    await user.click(
      within(sunriseDialog).getByRole('button', { name: 'Закрыть рецепт' }),
    );

    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEYS.profiles)).toContain('Аня');
    });

    unmount();
    render(<App />);

    expect(
      await screen.findByRole('button', { name: 'Профиль: Аня. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с напитка Текила' }),
    ).toHaveAttribute('aria-pressed', 'true');

    const savedDialog = await openShortlistRecipe(user, 'Текила-санрайз');
    expect(
      within(savedDialog).getByRole('button', {
        name: 'Убрать лайк с коктейля «Текила-санрайз»',
      }),
    ).toHaveTextContent('1');
    expect(within(savedDialog).getByText(/Лайкнули:/)).toHaveTextContent(
      'Лайкнули: Аня',
    );
  });

  it('ведёт независимые профили на одном устройстве', async () => {
    const user = userEvent.setup();
    render(<App />);

    await saveProfileName(user, 'Аня');
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк напитку Текила' }),
    );

    await saveProfileName(user, 'Боря');
    expect(
      await screen.findByRole('button', { name: 'Профиль: Боря. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Поставить лайк напитку Текила' }),
    ).toHaveAttribute('aria-pressed', 'false');
    await user.click(
      screen.getByRole('button', { name: 'Поставить лайк напитку Джин' }),
    );

    await saveProfileName(user, 'Аня');
    expect(
      await screen.findByRole('button', { name: 'Профиль: Аня. Изменить имя' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Убрать лайк с напитка Текила' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'Поставить лайк напитку Джин' }),
    ).toHaveAttribute('aria-pressed', 'false');

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.profiles) ?? '{}');
    expect(stored[profileKeyForName('Аня')].likedSpirits).toEqual(['tequila']);
    expect(stored[profileKeyForName('Боря')].likedSpirits).toEqual(['gin']);
  });

  it('показывает общий счётчик лайков с нескольких профилей', async () => {
    const user = userEvent.setup();
    render(<App />);

    await saveProfileName(user, 'Аня');
    const anyaDialog = await openShortlistRecipe(user, 'Негрони');
    await user.click(
      within(anyaDialog).getByRole('button', { name: 'Поставить лайк коктейлю «Негрони»' }),
    );
    expect(
      within(anyaDialog).getByRole('button', { name: 'Убрать лайк с коктейля «Негрони»' }),
    ).toHaveTextContent('1');
    await user.click(within(anyaDialog).getByRole('button', { name: 'Закрыть рецепт' }));

    await saveProfileName(user, 'Боря');
    const boryaDialog = await openShortlistRecipe(user, 'Негрони');
    await user.click(
      within(boryaDialog).getByRole('button', { name: 'Поставить лайк коктейлю «Негрони»' }),
    );
    expect(
      within(boryaDialog).getByRole('button', { name: 'Убрать лайк с коктейля «Негрони»' }),
    ).toHaveTextContent('2');
    expect(within(boryaDialog).getByText(/Лайкнули:/)).toHaveTextContent(
      'Лайкнули: Аня, Боря',
    );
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

describe('Структура страницы', () => {
  it('показывает шорт-лист и не показывает раздел выбора коктейлей', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Новый год со вкусом',
    );
    expect(screen.getByRole('heading', { name: 'Наш шорт-лист' })).toBeInTheDocument();
    expect(document.getElementById('shortlist')).toBeInTheDocument();
    expect(document.getElementById('catalog')).not.toBeInTheDocument();
    expect(document.getElementById('shopping-list')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Коктейли' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Смотреть шорт-лист' })).toHaveAttribute(
      'href',
      '#shortlist',
    );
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
      screen.getByRole('button', { name: 'Убрать лайк с напитка Текила' }),
    ).toBeInTheDocument();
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
    expect(stored[profileKeyForName('Аня')].likedSpirits).toEqual(['vodka', 'tequila']);
  });

  it('сообщает о повреждённой ссылке и не ломает сайт', async () => {
    window.history.replaceState(null, '', '/#vote=broken-link');
    render(<App />);
    expect(await screen.findByRole('status')).toHaveTextContent(/Ссылка с выбором повреждена/);
    expect(screen.getByRole('heading', { name: 'Наш шорт-лист' })).toBeInTheDocument();
  });
});
