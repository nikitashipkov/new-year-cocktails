import { useEffect, useMemo, useRef, useState } from 'react';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PartyCalculator } from './components/PartyCalculator';
import { ProfileDialog } from './components/ProfileDialog';
import { RecipeDialog } from './components/RecipeDialog';
import { ShortlistSection } from './components/ShortlistSection';
import { SpiritShelf } from './components/SpiritShelf';
import { ToolsSection } from './components/ToolsSection';
import {
  ALL_RECIPE_IDS,
  AUTHOR_RECIPES,
  EXTRA_IBA_RECIPES,
  IBA_CURATED_RECIPES,
  getAvailableRecipes,
} from './data/recipes';
import { SPIRITS, createCustomSpiritId } from './data/spirits';
import { useSharedParty } from './hooks/useSharedParty';
import { useSharedLikes } from './hooks/useSharedLikes';
import { calculateAlcohol, calculateIce } from './lib/calculators';
import { countLikesLocally, countLikesShared } from './lib/likeCounts';
import { buildShoppingList } from './lib/shoppingList';
import {
  GUEST_KEY,
  STORAGE_KEYS,
  decodeVote,
  encodeVote,
  loadActiveProfileKey,
  loadCheckedShopping,
  loadCheckedTools,
  loadPartySettings,
  loadProfiles,
  loadTheme,
  mergeVoteIntoProfiles,
  normalizeName,
  profileKeyForName,
  saveActiveProfileKey,
  saveJson,
  saveTheme,
} from './lib/storage';
import { buildTools } from './lib/tools';
import type {
  LikeKind,
  PartySettings,
  Profile,
  Profiles,
  Recipe,
  CustomSpiritInput,
  Theme,
} from './types';

interface ToastState {
  id: number;
  message: string;
}

interface PendingLike {
  kind: LikeKind;
  id: string;
  liked: boolean;
}

function emptyProfile(name: string): Profile {
  return { name, likedRecipes: [], likedSpirits: [] };
}

function applyPendingLike(profile: Profile, pending: PendingLike): Profile {
  if (pending.kind === 'recipe') {
    const liked = profile.likedRecipes.includes(pending.id);
    if (pending.liked === liked) return profile;
    return {
      ...profile,
      likedRecipes: pending.liked
        ? [...profile.likedRecipes, pending.id]
        : profile.likedRecipes.filter((id) => id !== pending.id),
    };
  }
  const liked = profile.likedSpirits.includes(pending.id);
  if (pending.liked === liked) return profile;
  return {
    ...profile,
    likedSpirits: pending.liked
      ? [...profile.likedSpirits, pending.id]
      : profile.likedSpirits.filter((id) => id !== pending.id),
  };
}

export default function App() {
  const [profiles, setProfiles] = useState<Profiles>(() => loadProfiles());
  const [activeKey, setActiveKey] = useState<string>(() => loadActiveProfileKey());
  const [party, setParty] = useState<PartySettings>(() => loadPartySettings());
  const [checkedTools, setCheckedTools] = useState<string[]>(() => loadCheckedTools());
  const [checkedShopping, setCheckedShopping] = useState<string[]>(() => loadCheckedShopping());
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingLike, setPendingLike] = useState<PendingLike | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastCounter = useRef(0);
  const importHandled = useRef(false);

  const notify = (message: string) => {
    toastCounter.current += 1;
    setToast({ id: toastCounter.current, message });
  };

  const cloud = useSharedLikes({ profiles, activeKey, setProfiles, notify });
  const plan = useSharedParty({
    party,
    setParty,
    checkedTools,
    setCheckedTools,
    checkedShopping,
    setCheckedShopping,
    notify,
  });

  useEffect(() => {
    saveJson(STORAGE_KEYS.profiles, profiles);
  }, [profiles]);

  useEffect(() => {
    saveActiveProfileKey(activeKey);
  }, [activeKey]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.party, party);
  }, [party]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.tools, checkedTools);
  }, [checkedTools]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.shortlistShopping, checkedShopping);
  }, [checkedShopping]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (activeKey !== GUEST_KEY && !profiles[activeKey]) {
      setActiveKey(GUEST_KEY);
    }
  }, [activeKey, profiles]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (importHandled.current) return;
    importHandled.current = true;
    const hash = window.location.hash;
    if (!hash.startsWith('#vote=')) return;
    const encoded = hash.slice('#vote='.length);
    const vote = decodeVote(encoded, ALL_RECIPE_IDS);
    if (!vote) {
      notify('Ссылка с выбором повреждена. Попросите друга скопировать её ещё раз.');
    } else {
      const merged = mergeVoteIntoProfiles(loadProfiles(), vote);
      setProfiles(merged.profiles);
      setActiveKey(merged.key);
      notify(
        vote.n
          ? `Выбор пользователя ${vote.n} добавлен. Можно ставить лайки дальше!`
          : 'Выбор гостя добавлен. Можно ставить лайки дальше!',
      );
    }
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }, []);

  const activeProfile = activeKey === GUEST_KEY ? profiles[GUEST_KEY] : profiles[activeKey];
  const displayName = activeProfile?.name || 'Гость';
  const hasNamedProfile = Boolean(
    displayName && displayName.toLocaleLowerCase('ru-RU') !== 'гость',
  );
  const myLikedRecipes = activeProfile?.likedRecipes ?? [];
  const myLikedSpirits = activeProfile?.likedSpirits ?? [];

  const localCounts = useMemo(() => countLikesLocally(profiles), [profiles]);
  const cloudCounts = useMemo(
    () =>
      cloud.cloudReady && cloud.activeUserId
        ? countLikesShared(cloud.rows, cloud.activeUserId, activeProfile)
        : null,
    [cloud.cloudReady, cloud.activeUserId, cloud.rows, activeProfile],
  );
  const {
    recipeCounts: recipeLikeCounts,
    spiritCounts: spiritLikes,
    recipeLikers,
    spiritLikers,
  } = cloudCounts ?? localCounts;
  const selectedLikeCount = selectedRecipe
    ? (recipeLikeCounts.get(selectedRecipe.id) ?? 0)
    : 0;
  const selectedLikers = selectedRecipe
    ? (recipeLikers.get(selectedRecipe.id) ?? [])
    : [];

  const availableRecipes = useMemo(
    () => getAvailableRecipes(party.customSpirits),
    [party.customSpirits],
  );
  const pantryAvailableCount = useMemo(
    () => availableRecipes.filter((recipe) => recipe.pantryOnly).length,
    [availableRecipes],
  );
  const visibleAuthorRecipes = useMemo(
    () => availableRecipes.filter((recipe) => recipe.sourceType === 'author'),
    [availableRecipes],
  );
  const visibleAuthorCount = visibleAuthorRecipes.length;
  const visibleShotCount = visibleAuthorRecipes.filter(
    (recipe) => recipe.glass === 'shot',
  ).length;
  const extraIbaUnlockedCount =
    availableRecipes.filter((recipe) => recipe.sourceType === 'iba').length -
    IBA_CURATED_RECIPES.length;
  const lockedShotCount = AUTHOR_RECIPES.length - visibleAuthorCount;
  const shoppingItems = useMemo(
    () => buildShoppingList(recipeLikeCounts, party.inventory, party.customSpirits),
    [recipeLikeCounts, party.inventory, party.customSpirits],
  );
  const toolData = useMemo(() => buildTools(availableRecipes), [availableRecipes]);

  const alcohol = calculateAlcohol(party);
  const ice = calculateIce(party);

  const requestLike = (kind: LikeKind, id: string) => {
    const current =
      profiles[activeKey] ??
      emptyProfile(activeKey === GUEST_KEY ? 'Гость' : displayName);
    const liked =
      kind === 'recipe'
        ? current.likedRecipes.includes(id)
        : current.likedSpirits.includes(id);
    if (!hasNamedProfile) {
      setPendingLike({ kind, id, liked: !liked });
      setProfileOpen(true);
      return;
    }
    const updated = applyPendingLike(current, { kind, id, liked: !liked });
    setProfiles((previous) => ({
      ...previous,
      [activeKey]: updated,
    }));
    cloud.pushProfile(activeKey, updated);
  };

  const toggleRecipeLike = (recipeId: string) => requestLike('recipe', recipeId);
  const toggleSpiritLike = (spiritId: string) => requestLike('spirit', spiritId);

  const addCustomSpirit = (input: CustomSpiritInput) => {
    const spirit = {
      id: createCustomSpiritId(),
      name: input.name,
      bottles: input.bottles,
      volumeMl: input.volumeMl,
      abv: input.abv,
    };
    setParty((previous) => ({
      ...previous,
      customSpirits: [...previous.customSpirits, spirit],
    }));
    notify(`${input.name} добавлен на полку и в расчёт.`);
  };

  const saveProfileName = (rawName: string) => {
    const name = normalizeName(rawName);
    if (!name || name.toLocaleLowerCase('ru-RU') === 'гость') {
      notify('Введите имя, отличное от «Гость», чтобы ставить лайки.');
      return;
    }
    const nextKey = profileKeyForName(name);
    const pending = pendingLike;

    const existingProfile = profiles[nextKey];
    if (activeKey === GUEST_KEY && !existingProfile) {
      cloud.transferGuestSession(nextKey);
    }

    let nextProfile: Profile;
    if (existingProfile) {
      nextProfile = { ...existingProfile, name };
    } else {
      const guest = activeKey === GUEST_KEY ? profiles[GUEST_KEY] : undefined;
      nextProfile = {
        name,
        likedRecipes: guest?.likedRecipes ?? [],
        likedSpirits: guest?.likedSpirits ?? [],
      };
    }
    if (pending) nextProfile = applyPendingLike(nextProfile, pending);

    const shouldClearGuest = activeKey === GUEST_KEY && !existingProfile;
    if (nextKey === activeKey) {
      const updated = nextProfile;
      setProfiles((previous) => ({ ...previous, [activeKey]: updated }));
      cloud.pushProfile(activeKey, updated);
    } else {
      setProfiles((previous) => {
        const next = { ...previous, [nextKey]: nextProfile };
        if (shouldClearGuest && previous[GUEST_KEY]) {
          next[GUEST_KEY] = emptyProfile('Гость');
        }
        return next;
      });
      setActiveKey(nextKey);
      cloud.pushProfile(nextKey, nextProfile);
    }
    if (pending) setPendingLike(null);

    if (pending) {
      notify(pending.liked ? `${name}, лайк поставлен!` : `${name}, лайк убран!`);
    } else if (nextKey === activeKey) {
      notify(`Привет, ${name}! Имя сохранено.`);
    } else {
      notify(`Привет, ${name}! Лайки теперь сохраняются под вашим именем.`);
    }
  };

  const closeProfileDialog = () => {
    setProfileOpen(false);
    setPendingLike(null);
  };

  const shareVote = async () => {
    const profile =
      activeProfile ??
      (activeKey === GUEST_KEY ? emptyProfile('Гость') : emptyProfile(displayName));
    if (profile.likedRecipes.length + profile.likedSpirits.length === 0) {
      notify('Сначала поставьте хотя бы один лайк — тогда появится ссылка для друзей.');
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}#vote=${encodeVote(profile)}`;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (copied) {
      notify('Ссылка с вашим выбором скопирована — отправьте её организатору.');
    } else {
      window.prompt('Скопируйте ссылку и отправьте её организатору:', url);
    }
  };

  const toggleTool = (id: string) => {
    setCheckedTools((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  };

  const toggleShopping = (id: string) => {
    setCheckedShopping((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  };

  return (
    <>
      <a className="skip-link" href="#catalog">
        Перейти к коктейлям
      </a>
      <div className="page-noise" aria-hidden="true" />
      <Header
        displayName={displayName}
        hasNamedProfile={hasNamedProfile}
        onOpenProfile={() => setProfileOpen(true)}
        cloudEnabled={cloud.enabled}
        cloudStatus={cloud.status}
        planStatus={plan.status}
        onRetryCloud={() => {
          cloud.retry();
          plan.retry();
        }}
        theme={theme}
        onToggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
      />
      <main id="main">
        <Hero
          recipeCount={availableRecipes.length}
          ibaCatalogCount={IBA_CURATED_RECIPES.length + EXTRA_IBA_RECIPES.length}
          authorCount={visibleAuthorCount}
          shotCount={visibleShotCount}
          extraUnlockedCount={extraIbaUnlockedCount}
          pantryRecipeCount={pantryAvailableCount}
          spiritCount={SPIRITS.length + party.customSpirits.length}
          guests={party.guests}
          cocktailsPerPerson={party.cocktailsPerPerson}
          iceTotalGrams={ice.totalGrams}
          perPersonMl={alcohol.perPersonMl}
        />
        <SpiritShelf
          inventory={party.inventory}
          customSpirits={party.customSpirits}
          recipes={availableRecipes}
          likedSpirits={myLikedSpirits}
          spiritLikes={spiritLikes}
          spiritLikers={spiritLikers}
          onToggleSpirit={toggleSpiritLike}
          onAddCustomSpirit={addCustomSpirit}
        />
        <ShortlistSection
          checkedShopping={checkedShopping}
          onToggleShopping={toggleShopping}
          onResetShopping={() => setCheckedShopping([])}
          onOpenRecipe={setSelectedRecipe}
        />
        <CatalogSection
          recipes={availableRecipes}
          lockedShotCount={lockedShotCount}
          profiles={profiles}
          activeProfileKey={activeKey}
          recipeLikeCounts={recipeLikeCounts}
          recipeLikers={recipeLikers}
          cloudEnabled={cloud.enabled}
          cloudStatus={cloud.status}
          onToggleRecipe={toggleRecipeLike}
          onOpenRecipe={setSelectedRecipe}
          onOpenProfile={() => setProfileOpen(true)}
          onShareVote={shareVote}
          shoppingItems={shoppingItems}
        />
        <PartyCalculator settings={party} onChange={setParty} />
        <ToolsSection
          tools={toolData.tools}
          glasses={toolData.glasses}
          checked={checkedTools}
          onToggle={toggleTool}
          onReset={() => setCheckedTools([])}
        />
      </main>
      <Footer />

      <RecipeDialog
        recipe={selectedRecipe}
        liked={selectedRecipe ? myLikedRecipes.includes(selectedRecipe.id) : false}
        likeCount={selectedLikeCount}
        likers={selectedLikers}
        onClose={() => setSelectedRecipe(null)}
        onToggleLike={toggleRecipeLike}
      />
      <ProfileDialog
        open={profileOpen}
        currentName={displayName}
        hasNamedProfile={hasNamedProfile}
        forLike={pendingLike !== null}
        onClose={closeProfileDialog}
        onSave={saveProfileName}
        syncEnabled={cloud.enabled}
      />

      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {toast ? (
          <div key={toast.id} className="toast" role="status">
            {toast.message}
          </div>
        ) : null}
      </div>
    </>
  );
}
