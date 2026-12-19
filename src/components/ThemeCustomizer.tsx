import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  Copy,
  Download,
  Fingerprint,
  KeyRound,
  LogOut,
  Palette,
  Plus,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Trash2,
  Type,
  User,
  X,
} from 'lucide-react';
import { FONTS, PALETTES, PAPERS } from '../data/themes';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';
import {
  buildInviteUrl,
  extractJoinCode,
  fetchSpaceSummary,
  generateSpaceCode,
  getPublicAppOrigin,
  supabase,
  uploadMediaFile,
  type UserMembershipWithMeta,
} from '../lib/supabase';
import { sendTestNotification } from '../lib/notifications';
import type { PaletteId, TamagotchiPet, ThemeConfig, UserId, UserProfile } from '../types';
import { CharacterThemePicker } from './CharacterThemePicker';
import { TamagotchiPicker } from './TamagotchiPicker';
import { UserAvatar } from './UserAvatar';

interface ThemeCustomizerProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  pet?: TamagotchiPet;
  onSetPet: (pet?: TamagotchiPet) => void;
  users: Record<UserId, UserProfile>;
  activeUserId: UserId;
  onUpdateProfile: (userId: UserId, patch: Partial<UserProfile>) => void;
  onExportJson: () => void;
  onResetDemo: () => void;
  authEmail?: string | null;
  spaceId?: string | null;
  memberships?: UserMembershipWithMeta[];
  onSwitchSpace?: (spaceId: string, role: UserId) => void;
  onCreateSpace?: (newSpaceId: string, title: string) => Promise<void>;
  onJoinSpace?: (targetSpaceId: string) => Promise<void>;
  onLeaveSpace?: (targetSpaceId: string) => Promise<void>;
  biometricSupported: boolean;
  biometricEnabled: boolean;
  onToggleBiometric: () => Promise<void>;
  onSignOut: () => Promise<void>;
  canNativeInstall: boolean;
  isPwaInstalled: boolean;
  isIos: boolean;
  onInstallPwa: () => Promise<boolean>;
  notifPermission: NotificationPermission | 'unsupported';
  onRequestNotifications: () => Promise<void>;
}

type CustomizerTab = 'style' | 'pet' | 'profiles' | 'data';

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  open,
  onClose,
  theme,
  onUpdateTheme,
  pet,
  onSetPet,
  users,
  activeUserId,
  onUpdateProfile,
  onExportJson,
  onResetDemo,
  authEmail,
  spaceId,
  memberships = [],
  onSwitchSpace,
  onCreateSpace,
  onJoinSpace,
  onLeaveSpace,
  biometricSupported,
  biometricEnabled,
  onToggleBiometric,
  onSignOut,
  canNativeInstall,
  isPwaInstalled,
  isIos,
  onInstallPwa,
  notifPermission,
  onRequestNotifications,
}) => {
  const otherUserId: UserId = activeUserId === 'user_a' ? 'user_b' : 'user_a';
  const myProfile = users[activeUserId];
  const otherProfile = users[otherUserId];

  const [section, setSection] = useState<CustomizerTab>('style');
  const [styleSubTab, setStyleSubTab] = useState<'character' | 'manual'>('character');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [titleDraft, setTitleDraft] = useState(theme.notebookTitle);
  const [subtitleDraft, setSubtitleDraft] = useState(theme.notebookSubtitle);
  const [myNameDraft, setMyNameDraft] = useState(myProfile.name);
  const [myBioDraft, setMyBioDraft] = useState(myProfile.bio ?? '');
  const [otherNicknameDraft, setOtherNicknameDraft] = useState(otherProfile.nickname ?? '');
  const [uploadingFor, setUploadingFor] = useState<UserId | null>(null);
  const [bioBusy, setBioBusy] = useState(false);

  // Manejo de sesión (correo / contraseña / recuperación)
  const [securityOpen, setSecurityOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Administración de múltiples diccionarios
  const [newDictMode, setNewDictMode] = useState<'none' | 'create' | 'join'>('none');
  const [newDictTitle, setNewDictTitle] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [dictBusy, setDictBusy] = useState(false);
  const [dictErr, setDictErr] = useState<string | null>(null);

  const { dragHandlers, sheetStyle } = useSwipeToDismiss(onClose);

  // Sincronizar borradores solo al abrir el sheet para evitar saltos mientras se escribe
  useEffect(() => {
    if (open) {
      setTitleDraft(theme.notebookTitle);
      setSubtitleDraft(theme.notebookSubtitle);
      setMyNameDraft(myProfile.name);
      setMyBioDraft(myProfile.bio ?? '');
      setOtherNicknameDraft(otherProfile.nickname ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeUserId]);

  if (!open || typeof document === 'undefined') return null;

  const handlePhotoUpload = async (uid: UserId, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFor(uid);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const url = await uploadMediaFile(file, 'words', ext);
      onUpdateProfile(uid, { photoUrl: url });
    } finally {
      setUploadingFor(null);
      e.target.value = '';
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:justify-end sm:p-0"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={sheetStyle}
        className="card-surface animate-sheet-up flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-3xl sm:p-6"
      >
        <div {...dragHandlers} className="shrink-0 cursor-grab active:cursor-grabbing">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-current opacity-20 sm:hidden" />

          {/* Header */}
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5" style={{ color: 'var(--accent)' }} />
              <h2 className="font-heading text-xl font-bold">Personalizar</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 hover:bg-black/10"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Pestañas */}
        <div className="subtle-surface mb-4 grid shrink-0 grid-cols-4 rounded-full p-1">
          {(
            [
              { id: 'style', label: 'Tema' },
              { id: 'pet', label: 'Mascota' },
              { id: 'profiles', label: 'Nosotros' },
              { id: 'data', label: 'Cuenta' },
            ] as { id: CustomizerTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`rounded-full py-1.5 text-[11px] font-semibold transition ${
                section === t.id ? 'accent-btn shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden overscroll-contain pt-0.5 pr-0.5">
          {/* TAB 1: TEMA (subdividido en Personaje vs Manual para máxima claridad) */}
          {section === 'style' && (
            <div className="space-y-5">
              <div className="flex gap-4 border-b ink-divider pb-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setStyleSubTab('character')}
                  className={`border-b-2 pb-1 transition ${
                    styleSubTab === 'character' ? 'opacity-100' : 'border-transparent opacity-50'
                  }`}
                  style={
                    styleSubTab === 'character'
                      ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
                      : undefined
                  }
                >
                  ✨ Por personaje
                </button>
                <button
                  type="button"
                  onClick={() => setStyleSubTab('manual')}
                  className={`border-b-2 pb-1 transition ${
                    styleSubTab === 'manual' ? 'opacity-100' : 'border-transparent opacity-50'
                  }`}
                  style={
                    styleSubTab === 'manual'
                      ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
                      : undefined
                  }
                >
                  🎨 Paletas, papel y fuente
                </button>
              </div>

              {styleSubTab === 'character' ? (
                <CharacterThemePicker
                  current={theme.characterTheme}
                  onSelect={(characterTheme) => onUpdateTheme({ characterTheme })}
                />
              ) : (
                <div className="space-y-6">
                  <section className="space-y-2.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                      Paletas clásicas
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {(Object.keys(PALETTES) as PaletteId[]).map((pid) => {
                        const p = PALETTES[pid];
                        const active = !theme.characterTheme && theme.palette === pid;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onUpdateTheme({ palette: pid, characterTheme: undefined })}
                            className={`flex min-w-0 items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-left transition active:scale-[0.98] ${
                              active
                                ? 'ring-2 ring-amber-500 border-transparent subtle-surface'
                                : 'ink-border hover:bg-black/5'
                            }`}
                          >
                            <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                              {p.name}
                            </span>
                            <span className="flex shrink-0 -space-x-1">
                              {p.preview.map((hex, i) => (
                                <span
                                  key={i}
                                  style={{ backgroundColor: hex }}
                                  className="h-3.5 w-3.5 rounded-full border ink-border"
                                />
                              ))}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="space-y-2.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                      Textura de papel
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {PAPERS.map((paper) => {
                        const active = theme.paper === paper.id;
                        return (
                          <button
                            key={paper.id}
                            type="button"
                            onClick={() => onUpdateTheme({ paper: paper.id })}
                            className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                              active ? 'accent-btn border-transparent' : 'ink-border hover:bg-black/5'
                            }`}
                          >
                            {paper.name}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="space-y-2.5">
                    <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                      <Type className="h-3.5 w-3.5" /> Tipografía
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {FONTS.map((f) => {
                        const active = theme.font === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => onUpdateTheme({ font: f.id })}
                            style={{ fontFamily: f.heading }}
                            className={`rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition ${
                              active
                                ? 'ring-2 ring-amber-500 border-transparent subtle-surface'
                                : 'ink-border hover:bg-black/5'
                            }`}
                          >
                            {f.name}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MASCOTA TAMAGOTCHI (INDEPENDIENTE DEL TEMA) */}
          {section === 'pet' && (
            <TamagotchiPicker current={pet} onSelect={onSetPet} />
          )}

          {/* TAB 3: NOSOTROS (fotos de perfil + portada con estado local sin lag) */}
          {section === 'profiles' && (
            <>
              <section className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  <Sparkles className="h-3.5 w-3.5" /> Portada
                </h3>
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={() =>
                    titleDraft.trim() && onUpdateTheme({ notebookTitle: titleDraft.trim() })
                  }
                  placeholder="Nombre del diccionario"
                  className="w-full rounded-2xl border ink-border bg-transparent px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  value={subtitleDraft}
                  onChange={(e) => setSubtitleDraft(e.target.value)}
                  onBlur={() => onUpdateTheme({ notebookSubtitle: subtitleDraft })}
                  placeholder="Subtítulo o frase de ustedes"
                  className="w-full rounded-2xl border ink-border bg-transparent px-3.5 py-2.5 text-xs outline-none focus:border-amber-500"
                />
              </section>

              <section className="space-y-3">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  <User className="h-3.5 w-3.5" /> Tu perfil
                </h3>

                {/* Tu perfil: solo tú editas tu foto, nombre principal y descripción */}
                <div className="subtle-surface space-y-3 rounded-2xl p-3.5">
                  <div className="flex items-center gap-3">
                    <label className="relative shrink-0 cursor-pointer" title="Subir tu foto de perfil">
                      <UserAvatar user={myProfile} size="lg" />
                      <span className="accent-btn absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full shadow">
                        <Camera className="h-3 w-3" />
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePhotoUpload(activeUserId, e)}
                        className="hidden"
                      />
                    </label>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={myNameDraft}
                        onChange={(e) => setMyNameDraft(e.target.value)}
                        onBlur={() =>
                          myNameDraft.trim() &&
                          onUpdateProfile(activeUserId, { name: myNameDraft.trim() })
                        }
                        className="card-surface h-10 w-full rounded-xl px-3 text-sm font-semibold outline-none"
                        placeholder="Tu nombre"
                      />
                      <div className="flex items-center justify-between text-[11px] opacity-65">
                        <span>
                          {uploadingFor === activeUserId
                            ? 'Subiendo foto...'
                            : myProfile.photoUrl
                              ? 'Toca tu foto para cambiar'
                              : 'Toca tu avatar para subir foto'}
                        </span>
                        {myProfile.photoUrl && (
                          <button
                            type="button"
                            onClick={() => onUpdateProfile(activeUserId, { photoUrl: undefined })}
                            className="underline"
                          >
                            Usar emoji
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={myBioDraft}
                    onChange={(e) => setMyBioDraft(e.target.value)}
                    onBlur={() =>
                      onUpdateProfile(activeUserId, { bio: myBioDraft.trim() || undefined })
                    }
                    className="card-surface h-9 w-full rounded-xl px-3 text-xs outline-none"
                    placeholder="Tu descripción corta (opcional)"
                  />

                  {myProfile.nickname && (
                    <p className="text-[11px] opacity-70">
                      Apodo que te puso <strong>{otherProfile.name}</strong>:{' '}
                      <span className="italic font-semibold">“{myProfile.nickname}”</span>
                    </p>
                  )}
                </div>

                {/* Otra persona: foto, nombre y estado son de solo lectura; solo puedes ponerle su apodo */}
                <div className="subtle-surface space-y-3 rounded-2xl p-3.5">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={otherProfile} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{otherProfile.name}</p>
                      <p className="truncate text-[11px] opacity-65">
                        {otherProfile.moodEmoji} {otherProfile.moodText}
                      </p>
                      {otherProfile.bio && (
                        <p className="truncate text-[11px] opacity-55">{otherProfile.bio}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold opacity-65">
                      Apodo que le pones a {otherProfile.name}
                    </label>
                    <input
                      type="text"
                      value={otherNicknameDraft}
                      onChange={(e) => setOtherNicknameDraft(e.target.value)}
                      onBlur={() =>
                        onUpdateProfile(otherUserId, {
                          nickname: otherNicknameDraft.trim() || undefined,
                        })
                      }
                      className="card-surface h-10 w-full rounded-xl px-3 text-xs font-medium outline-none"
                      placeholder={`Ponle un apodo a ${otherProfile.name}...`}
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {/* TAB 3: CUENTA, INVITACIÓN, HUELLA Y RESPALDO */}
          {section === 'data' && (
            <section className="space-y-3">
              {spaceId && (
                <div className="subtle-surface space-y-2.5 rounded-2xl p-3.5">
                  <div className="text-xs font-bold">Invita a tu persona favorita 💌</div>
                  <p className="text-[11px] opacity-70">
                    Envíale este link para que cree su cuenta y entre directo a este mismo diccionario:
                  </p>
                  <div className="card-surface truncate rounded-xl px-3 py-2 font-mono text-[11px]">
                    {buildInviteUrl(spaceId)}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(buildInviteUrl(spaceId));
                        setCopiedInvite(true);
                        window.setTimeout(() => setCopiedInvite(false), 2000);
                      }}
                      className="card-surface inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold"
                    >
                      {copiedInvite ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedInvite ? 'Copiado' : 'Copiar link'}
                    </button>
                    {typeof navigator !== 'undefined' && 'share' in navigator && (
                      <button
                        type="button"
                        onClick={() =>
                          void navigator.share({
                            title: theme.notebookTitle,
                            text: `¡Únete a nuestro diccionario compartido “${theme.notebookTitle}”!`,
                            url: buildInviteUrl(spaceId),
                          })
                        }
                        className="accent-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Compartir
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Administración de todos tus diccionarios */}
              {authEmail && onSwitchSpace && (
                <div className="subtle-surface space-y-2.5 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                      Mis diccionarios ({memberships.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDictErr(null);
                          setNewDictMode((m) => (m === 'create' ? 'none' : 'create'));
                        }}
                        className="card-surface inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      >
                        <Plus className="h-3 w-3" />
                        Nuevo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDictErr(null);
                          setNewDictMode((m) => (m === 'join' ? 'none' : 'join'));
                        }}
                        className="card-surface rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      >
                        Unirme
                      </button>
                    </div>
                  </div>

                  {newDictMode === 'create' && onCreateSpace && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!newDictTitle.trim()) return;
                        setDictBusy(true);
                        setDictErr(null);
                        try {
                          await onCreateSpace(generateSpaceCode(), newDictTitle.trim());
                          setNewDictTitle('');
                          setNewDictMode('none');
                          onClose();
                        } finally {
                          setDictBusy(false);
                        }
                      }}
                      className="flex gap-1.5"
                    >
                      <input
                        type="text"
                        value={newDictTitle}
                        onChange={(e) => setNewDictTitle(e.target.value)}
                        placeholder="Nombre del nuevo diccionario..."
                        className="card-surface h-9 flex-1 rounded-xl px-3 text-xs outline-none"
                      />
                      <button
                        type="submit"
                        disabled={dictBusy || !newDictTitle.trim()}
                        className="accent-btn h-9 rounded-xl px-3 text-xs font-semibold disabled:opacity-45"
                      >
                        Crear
                      </button>
                    </form>
                  )}

                  {newDictMode === 'join' && onJoinSpace && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const code = extractJoinCode(joinInput);
                        if (!code) return;
                        setDictBusy(true);
                        setDictErr(null);
                        try {
                          const summary = await fetchSpaceSummary(code);
                          if (!summary.exists) {
                            setDictErr('No encontramos un diccionario con ese código.');
                            return;
                          }
                          await onJoinSpace(code);
                          setJoinInput('');
                          setNewDictMode('none');
                          onClose();
                        } finally {
                          setDictBusy(false);
                        }
                      }}
                      className="space-y-1.5"
                    >
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={joinInput}
                          onChange={(e) => setJoinInput(e.target.value)}
                          placeholder="Pega el link o código dic-..."
                          className="card-surface h-9 flex-1 rounded-xl px-3 text-xs outline-none"
                        />
                        <button
                          type="submit"
                          disabled={dictBusy || !joinInput.trim()}
                          className="accent-btn h-9 rounded-xl px-3 text-xs font-semibold disabled:opacity-45"
                        >
                          Entrar
                        </button>
                      </div>
                      {dictErr && <p className="text-[11px] text-rose-600">{dictErr}</p>}
                    </form>
                  )}

                  <div className="space-y-1.5">
                    {memberships.map((m) => {
                      const active = m.space_id === spaceId;
                      return (
                        <div
                          key={m.space_id}
                          className={`card-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2 ${
                            active ? 'ring-2 ring-amber-500/70' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSwitchSpace(m.space_id, m.role)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-bold">{m.title}</span>
                              {active && (
                                <span className="accent-soft-badge shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold">
                                  Activo
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] opacity-60">
                              {m.wordCount} {m.wordCount === 1 ? 'palabra' : 'palabras'} · {m.space_id}
                            </p>
                          </button>

                          {onLeaveSpace && memberships.length > 1 && (
                            <button
                              type="button"
                              onClick={() => void onLeaveSpace(m.space_id)}
                              className="rounded-full p-1.5 text-rose-600 opacity-65 hover:bg-rose-500/10 hover:opacity-100"
                              title="Salir de este diccionario"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Manejo de sesión: correo, contraseña y recuperación */}
              {authEmail && (
                <div className="subtle-surface space-y-2.5 rounded-2xl p-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSecurityOpen((v) => !v);
                      setAuthMsg(null);
                    }}
                    className="flex w-full items-center justify-between gap-2 text-left"
                  >
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 opacity-60">
                        <KeyRound className="h-3.5 w-3.5" />
                        Sesión y seguridad
                      </span>
                      <div className="mt-0.5 truncate font-semibold">{authEmail}</div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 opacity-60 transition ${
                        securityOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {securityOpen && supabase && (
                    <div className="space-y-2.5 border-t ink-divider pt-2.5">
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!supabase || !newEmail.trim()) return;
                          setAuthBusy(true);
                          setAuthMsg(null);
                          try {
                            const { error } = await supabase.auth.updateUser({
                              email: newEmail.trim(),
                            });
                            if (error) throw error;
                            setAuthMsg({
                              kind: 'ok',
                              text: 'Revisa tu nuevo correo para confirmar el cambio.',
                            });
                            setNewEmail('');
                          } catch (err) {
                            setAuthMsg({
                              kind: 'err',
                              text: err instanceof Error ? err.message : 'No se pudo actualizar el correo.',
                            });
                          } finally {
                            setAuthBusy(false);
                          }
                        }}
                        className="flex gap-1.5"
                      >
                        <input
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="Nuevo correo electrónico"
                          className="card-surface h-9 flex-1 rounded-xl px-3 text-xs outline-none"
                        />
                        <button
                          type="submit"
                          disabled={authBusy || !newEmail.trim()}
                          className="card-surface h-9 rounded-xl px-3 text-[11px] font-semibold disabled:opacity-45"
                        >
                          Cambiar
                        </button>
                      </form>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!supabase || newPass.length < 6) return;
                          setAuthBusy(true);
                          setAuthMsg(null);
                          try {
                            const { error } = await supabase.auth.updateUser({ password: newPass });
                            if (error) throw error;
                            setAuthMsg({ kind: 'ok', text: 'Contraseña actualizada ✓' });
                            setNewPass('');
                          } catch (err) {
                            setAuthMsg({
                              kind: 'err',
                              text:
                                err instanceof Error
                                  ? err.message
                                  : 'No se pudo actualizar la contraseña.',
                            });
                          } finally {
                            setAuthBusy(false);
                          }
                        }}
                        className="flex gap-1.5"
                      >
                        <input
                          type="password"
                          minLength={6}
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          placeholder="Nueva contraseña (mín. 6)"
                          className="card-surface h-9 flex-1 rounded-xl px-3 text-xs outline-none"
                        />
                        <button
                          type="submit"
                          disabled={authBusy || newPass.length < 6}
                          className="card-surface h-9 rounded-xl px-3 text-[11px] font-semibold disabled:opacity-45"
                        >
                          Guardar
                        </button>
                      </form>

                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={async () => {
                          if (!supabase) return;
                          setAuthBusy(true);
                          setAuthMsg(null);
                          try {
                            const { error } = await supabase.auth.resetPasswordForEmail(authEmail, {
                              redirectTo: getPublicAppOrigin(),
                            });
                            if (error) throw error;
                            setAuthMsg({
                              kind: 'ok',
                              text: `Enlace de recuperación enviado a ${authEmail}.`,
                            });
                          } catch (err) {
                            setAuthMsg({
                              kind: 'err',
                              text:
                                err instanceof Error
                                  ? err.message
                                  : 'No se pudo enviar el enlace.',
                            });
                          } finally {
                            setAuthBusy(false);
                          }
                        }}
                        className="text-[11px] font-semibold underline underline-offset-4 opacity-70 hover:opacity-100"
                      >
                        Enviar correo de recuperación de contraseña
                      </button>

                      {authMsg && (
                        <p
                          className={`text-[11px] font-medium ${
                            authMsg.kind === 'ok' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {authMsg.text}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Instalar como app PWA en el teléfono + Notificaciones del Tamagotchi */}
              {!isPwaInstalled && (
                <div className="subtle-surface space-y-2 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <Smartphone className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                    Instalar Dic2nary en tu teléfono
                  </div>
                  {canNativeInstall ? (
                    <button
                      type="button"
                      onClick={() => void onInstallPwa()}
                      className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold"
                    >
                      <Smartphone className="h-4 w-4" />
                      Descargar / Instalar app
                    </button>
                  ) : isIos ? (
                    <p className="text-[11px] leading-relaxed opacity-75">
                      En Safari toca el botón <strong>Compartir</strong> y luego{' '}
                      <strong>“Añadir a pantalla de inicio”</strong> para tener el ícono en tu iPhone.
                    </p>
                  ) : (
                    <p className="text-[11px] leading-relaxed opacity-75">
                      Abre el menú de tu navegador (⋮) y toca <strong>“Instalar aplicación”</strong> o{' '}
                      <strong>“Añadir a pantalla principal”</strong>.
                    </p>
                  )}
                </div>
              )}

              {notifPermission !== 'unsupported' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={notifPermission === 'granted'}
                    onClick={() => void onRequestNotifications()}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition ${
                      notifPermission === 'granted' ? 'accent-soft-badge' : 'subtle-surface hover:brightness-95'
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                    {notifPermission === 'granted'
                      ? 'Notificaciones activas ✓'
                      : 'Activar notificaciones'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void sendTestNotification(pet?.name)}
                    className="subtle-surface inline-flex items-center justify-center rounded-2xl px-3.5 py-3 text-xs font-semibold transition hover:brightness-95 active:scale-95"
                    title="Probar sonido personalizado"
                  >
                    Probar 🔊
                  </button>
                </div>
              )}

              {biometricSupported && (
                <button
                  type="button"
                  disabled={bioBusy}
                  onClick={async () => {
                    setBioBusy(true);
                    try {
                      await onToggleBiometric();
                    } finally {
                      setBioBusy(false);
                    }
                  }}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition ${
                    biometricEnabled ? 'accent-soft-badge' : 'accent-btn'
                  }`}
                >
                  <Fingerprint className="h-4 w-4" />
                  {bioBusy
                    ? 'Esperando huella / Face ID...'
                    : biometricEnabled
                      ? 'Desactivar acceso con huella'
                      : 'Activar acceso con huella / Face ID'}
                </button>
              )}

              <button
                type="button"
                onClick={onExportJson}
                className="subtle-surface inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition hover:brightness-95"
              >
                <Download className="h-4 w-4" />
                Descargar respaldo JSON
              </button>

              {authEmail && (
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border ink-border py-3 text-xs font-semibold hover:bg-black/5"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesión
                </button>
              )}

              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 py-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10"
              >
                <RotateCcw className="h-4 w-4" />
                Restaurar datos de ejemplo
              </button>
            </section>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
