import { Heart, Share2, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { normalizeName } from '../lib/storage';

interface ProfileDialogProps {
  open: boolean;
  currentName: string;
  hasNamedProfile: boolean;
  forLike?: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  syncEnabled?: boolean;
}

export function ProfileDialog({
  open,
  currentName,
  hasNamedProfile,
  forLike = false,
  onClose,
  onSave,
  syncEnabled = false,
}: ProfileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(hasNamedProfile ? currentName : '');
      setError('');
    }
  }, [currentName, hasNamedProfile, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="profile-modal"
      aria-labelledby="profile-dialog-title"
      onClose={onClose}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <button
        type="button"
        className="modal-close modal-close--dark"
        onClick={() => dialogRef.current?.close()}
        aria-label="Закрыть окно профиля"
      >
        <X size={20} aria-hidden="true" />
      </button>

      <div className="profile-modal__icon" aria-hidden="true">
        <UserRound size={27} strokeWidth={1.7} />
      </div>
      <span className="profile-modal__kicker">
        {forLike ? 'Имя нужно для лайка' : 'Профиль на этом устройстве'}
      </span>
      <h2 id="profile-dialog-title">
        {hasNamedProfile ? `Привет, ${currentName}!` : 'Как вас зовут?'}
      </h2>
      <p className="profile-modal__lead">
        {forLike
          ? 'Чтобы поставить лайк, укажите имя. Оно появится рядом с выбранным коктейлем или напитком, а лайк сразу засчитается.'
          : syncEnabled
            ? 'Имя обязательно для лайков. Оно будет видно друзьям рядом с вашими коктейлями и напитками, а общий план и приборы синхронизируются между устройствами.'
            : 'Имя обязательно для лайков. Оно подписывает ваши коктейли и напитки, а сайт запоминает выбор отдельно от других профилей на этом устройстве.'}
      </p>

      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          const cleanName = normalizeName(name);
          if (!cleanName) {
            setError(
              forLike ? 'Введите имя, чтобы поставить лайк.' : 'Введите имя, чтобы сохранить профиль.',
            );
            inputRef.current?.focus();
            return;
          }
          if (cleanName.toLocaleLowerCase('ru-RU') === 'гость') {
            setError('Имя «Гость» зарезервировано. Введите другое имя.');
            inputRef.current?.focus();
            return;
          }
          setError('');
          onSave(cleanName);
          dialogRef.current?.close();
        }}
        noValidate
      >
        <label htmlFor="profile-name">Ваше имя</label>
        <input
          ref={inputRef}
          id="profile-name"
          name="profile-name"
          type="text"
          maxLength={40}
          autoComplete="given-name"
          placeholder="Например, Аня"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError('');
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'profile-name-error' : undefined}
          required
        />
        {error ? (
          <p id="profile-name-error" className="profile-form__error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="profile-form__actions">
          <button type="submit" className="button button--gold">
            {forLike ? 'Сохранить имя и лайкнуть' : 'Сохранить имя'}
          </button>
        </div>
      </form>

      <div className="profile-modal__tips">
        <div>
          <Heart size={17} aria-hidden="true" />
          <p>
            {syncEnabled ? (
              <>
                <b>Всё общее — в реальном времени.</b> Друзья видят ваше имя рядом с лайками,
                а гости, лёд и приборы обновляются у всех. При потере сети изменения отправятся
                позже.
              </>
            ) : (
              <>
                <b>Лайки сохраняются в браузере.</b> Имя нужно только для профилей на этом
                устройстве и подписывает ваши лайки.
              </>
            )}
          </p>
        </div>
        <div>
          <Share2 size={17} aria-hidden="true" />
          <p>
            {syncEnabled ? (
              <>
                <b>Хотите перенести выбор?</b> Кнопка «Поделиться выбором» в каталоге переносит
                лайки на другое устройство или в другой браузер.
              </>
            ) : (
              <>
                <b>Хотите собрать голоса друзей?</b> Пусть каждый поставит лайки и нажмёт
                «Поделиться выбором» в каталоге — вы откроете ссылку и увидите его голос у себя.
              </>
            )}
          </p>
        </div>
      </div>
    </dialog>
  );
}
