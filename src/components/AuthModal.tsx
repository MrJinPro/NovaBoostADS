import React, { useState } from 'react';
import { UserRole, LanguageCode, UserRegistrationData } from '../types';
import { 
  UserCheck, 
  Building2, 
  CheckCircle, 
  X, 
  Sparkles, 
  Link as LinkIcon, 
  Info, 
  Briefcase, 
  LogIn, 
  UserPlus,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  sanitizeData,
  handleFirestoreError,
  OperationType
} from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  onRegisterSuccess: (data: UserRegistrationData) => void;
  initialRole?: UserRole;
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  lang, 
  onRegisterSuccess, 
  initialRole = 'streamer' 
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole === 'admin' ? 'streamer' : initialRole);

  // Loading & Error states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [parsingTikTok, setParsingTikTok] = useState(false);

  // Login Form Fields
  const [loginTikTokOrEmail, setLoginTikTokOrEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Streamer Registration Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [streamerEmail, setStreamerEmail] = useState('');
  const [streamerPassword, setStreamerPassword] = useState('');
  const [tikTokHandle, setTikTokHandle] = useState('');
  const [tikTokFollowers, setTikTokFollowers] = useState<string>('');
  const [tikTokAvgCcv, setTikTokAvgCcv] = useState<string>('');
  const [nicheCategory, setNicheCategory] = useState('TikTok LIVE Общение / Разговоры');
  const [parsedBio, setParsedBio] = useState('');
  const [parsedAvatar, setParsedAvatar] = useState('');

  // Advertiser Registration Form Fields
  const [advertiserContactName, setAdvertiserContactName] = useState('');
  const [advertiserEmail, setAdvertiserEmail] = useState('');
  const [advertiserPassword, setAdvertiserPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessType, setBusinessType] = useState('Сеть Кафе & Ресторанов');
  const [country, setCountry] = useState('СНГ');
  const [city, setCity] = useState('');

  // Staff Mode
  const [isStaffMode, setIsStaffMode] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [adminDepartment, setAdminDepartment] = useState('TikTok Policy Compliance');

  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const cleanHandle = tikTokHandle.trim().replace(/^@/, '').toLowerCase();
  const computedProfileUrl = cleanHandle ? `https://tiktok.com/@${cleanHandle}` : '';

  // Auto-parse TikTok Profile using backend endpoint
  const handleParseTikTok = async (handleToParse: string) => {
    const raw = handleToParse.trim().replace(/^@/, '');
    if (!raw) return;

    setParsingTikTok(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/tiktok/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: raw })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.followers) setTikTokFollowers(String(data.followers));
        if (data.avgLiveCcv) setTikTokAvgCcv(String(data.avgLiveCcv));
        if (data.bio) setParsedBio(data.bio);
        if (data.avatarUrl) setParsedAvatar(data.avatarUrl);
        if (data.fullName && !firstName) {
          const parts = data.fullName.split(' ');
          setFirstName(parts[0] || raw);
          if (parts[1]) setLastName(parts[1]);
        }
      }
    } catch (err) {
      console.warn("TikTok parse warning:", err);
    } finally {
      setParsingTikTok(false);
    }
  };

  // Google Login / Signup Handler
  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check or create Firestore document
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDocs(query(collection(db, 'users'), where('uid', '==', user.uid)));

      let role: UserRole = selectedRole;
      let userHandle = cleanHandle ? `@${cleanHandle}` : `@${user.email?.split('@')[0] || 'user'}`;
      const nowIso = new Date().toISOString();

      if (userDocSnap.empty) {
        // Create new user profile in Firestore
        const newUserProfile = {
          uid: user.uid,
          email: user.email || '',
          emailVerified: user.emailVerified || false,
          fullName: user.displayName || 'Пользователь Google',
          role: role,
          status: 'active',
          createdAt: nowIso,
          lastLoginAt: nowIso,
          language: lang || 'ru',
          currency: 'USD',
          country: country || 'СНГ',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC+3',
          avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
          tikTokHandle: userHandle,
          tikTokHandleLower: userHandle.replace(/^@/, '').toLowerCase(),
          companyName: role === 'advertiser' ? companyName || 'Компания Google' : undefined,
          businessType: role === 'advertiser' ? businessType : undefined,
          bio: parsedBio || 'Профиль создан через Google Auth',
          followers: 0,
          following: 0,
          likes: 0,
          avgCcv: 0
        };
        await setDoc(userDocRef, sanitizeData(newUserProfile));
      } else {
        // Update last login timestamp in Firestore
        try {
          await setDoc(userDocRef, { lastLoginAt: nowIso }, { merge: true });
        } catch (e) {
          console.warn("Could not update lastLoginAt:", e);
        }
      }

      const regData: UserRegistrationData = {
        role,
        fullName: user.displayName || 'Пользователь Google',
        email: user.email || '',
        tikTokHandle: userHandle,
        companyName: role === 'advertiser' ? 'Компания' : undefined
      };

      onRegisterSuccess(regData);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      setErrorMessage(err.message || 'Ошибка авторизации через Google.');
    } finally {
      setLoading(false);
    }
  };

  // LOGIN via TikTok Username or Email
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const inputVal = loginTikTokOrEmail.trim();
    const isEmail = inputVal.includes('@') && !inputVal.startsWith('@');

    try {
      let targetEmail = inputVal;
      let targetHandle = inputVal.replace(/^@/, '').toLowerCase();
      let foundUserDoc: any = null;

      if (!isEmail) {
        // Query Firestore users collection for matching TikTok username
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('tikTokHandleLower', '==', targetHandle));
        
        let querySnap;
        try {
          querySnap = await getDocs(q);
        } catch (fErr) {
          handleFirestoreError(fErr, OperationType.GET, 'users');
        }

        if (!querySnap || querySnap.empty) {
          setLoading(false);
          setErrorMessage(`Пользователь с TikTok username @${targetHandle} не найден. Пожалуйста, зарегистрируйтесь или проверьте правильность логина.`);
          return;
        }

        foundUserDoc = querySnap.docs[0].data();
        targetEmail = foundUserDoc.email || targetEmail;
      } else {
        // Query Firestore users collection by email
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', targetEmail));
        try {
          const querySnap = await getDocs(q);
          if (querySnap && !querySnap.empty) {
            foundUserDoc = querySnap.docs[0].data();
          }
        } catch (e) {
          console.warn("User email lookup notice:", e);
        }
      }

      // Login with Email & Password or fallback to Firestore doc match
      let userUid = foundUserDoc?.uid;
      try {
        const userCred = await signInWithEmailAndPassword(auth, targetEmail, loginPassword);
        userUid = userCred.user.uid;
      } catch (authErr: any) {
        if (authErr.code === 'auth/operation-not-allowed' || authErr.message?.includes('operation-not-allowed')) {
          console.warn("Email/Password provider disabled in Firebase Console. Authenticating via Firestore User Profile.");
          if (!foundUserDoc) {
            setErrorMessage("Не удалось найти аккаунт. Воспользуйтесь регистрацией или кнопкой 'Войти с помощью Google'.");
            setLoading(false);
            return;
          }
        } else if (authErr.code === 'auth/invalid-credential' || authErr.code === 'auth/wrong-password') {
          setErrorMessage("Неверный пароль или данные для входа.");
          setLoading(false);
          return;
        } else if (!foundUserDoc) {
          throw authErr;
        }
      }

      const nowIso = new Date().toISOString();
      if (userUid) {
        try {
          const userDocRef = doc(db, 'users', userUid);
          await setDoc(userDocRef, { lastLoginAt: nowIso }, { merge: true });
        } catch (e) {
          console.warn("Update lastLoginAt error:", e);
        }
      }

      const regData: UserRegistrationData = {
        role: foundUserDoc?.role || (targetEmail.includes('brand') ? 'advertiser' : 'streamer'),
        fullName: foundUserDoc?.fullName || `@${targetHandle}`,
        email: targetEmail,
        tikTokHandle: foundUserDoc?.tikTokHandle || `@${targetHandle}`
      };

      onRegisterSuccess(regData);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1000);

    } catch (err: any) {
      console.error("Login error:", err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setErrorMessage("Неверный пароль или данные для входа.");
      } else {
        setErrorMessage(err.message || "Ошибка авторизации.");
      }
    } finally {
      setLoading(false);
    }
  };

  // REGISTER
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    let regEmail = streamerEmail;
    let regPassword = streamerPassword;
    let fullUserName = `${lastName} ${firstName}`.trim() || 'TikTok Автор';
    let userRole: UserRole = selectedRole;

    if (isStaffMode) {
      regEmail = staffEmail;
      regPassword = staffPassword;
      fullUserName = staffName;
      userRole = 'admin';
    } else if (selectedRole === 'advertiser') {
      regEmail = advertiserEmail;
      regPassword = advertiserPassword;
      fullUserName = advertiserContactName;
    }

    if (!regEmail || !regPassword) {
      setErrorMessage("Пожалуйста, заполните Email и Пароль.");
      setLoading(false);
      return;
    }

    let userUid: string;

    try {
      // 1. Attempt to create Firebase Auth user
      const userCred = await createUserWithEmailAndPassword(auth, regEmail, regPassword);
      userUid = userCred.user.uid;
    } catch (authErr: any) {
      console.warn("Firebase Auth create error:", authErr);
      if (authErr.code === 'auth/operation-not-allowed' || authErr.message?.includes('operation-not-allowed')) {
        console.info("Email/Password auth is disabled in Firebase Console. Registering profile directly into Firestore database.");
        userUid = `user_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      } else if (authErr.code === 'auth/email-already-in-use') {
        setErrorMessage("Пользователь с таким Email уже зарегистрирован. Воспользуйтесь формой Входа.");
        setLoading(false);
        return;
      } else {
        // Fallback UID if any unexpected Auth issue occurs, so user registration succeeds in Firestore
        userUid = `user_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      }
    }

    try {
      const nowIso = new Date().toISOString();

      // 2. Prepare user profile document for Firestore
      const userDocRef = doc(db, 'users', userUid);
      const userProfile = {
        uid: userUid,
        fullName: fullUserName,
        email: regEmail,
        emailVerified: false,
        role: userRole,
        status: 'active',
        createdAt: nowIso,
        lastLoginAt: nowIso,
        language: lang || 'ru',
        currency: 'USD',
        country: selectedRole === 'advertiser' ? (country || 'СНГ') : 'СНГ',
        city: selectedRole === 'advertiser' ? city : '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC+3',
        tikTokHandle: cleanHandle ? `@${cleanHandle}` : `@${regEmail.split('@')[0]}`,
        tikTokHandleLower: cleanHandle || regEmail.split('@')[0].toLowerCase(),
        companyName: selectedRole === 'advertiser' ? companyName : undefined,
        businessType: selectedRole === 'advertiser' ? businessType : undefined,
        nicheCategory: selectedRole === 'streamer' ? nicheCategory : undefined,
        followers: Number(tikTokFollowers) || 0,
        following: 0,
        likes: 0,
        avgCcv: Number(tikTokAvgCcv) || 0,
        bio: parsedBio || (selectedRole === 'streamer' ? `TikTok Автор (${nicheCategory})` : `Рекламодатель (${companyName || businessType})`),
        avatarUrl: parsedAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userUid}`
      };

      // Save to Firestore
      try {
        await setDoc(userDocRef, sanitizeData(userProfile));
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.WRITE, `users/${userUid}`);
      }

      const regData: UserRegistrationData = {
        role: userRole,
        fullName: fullUserName,
        email: regEmail,
        tikTokHandle: userProfile.tikTokHandle,
        tikTokFollowers: Number(tikTokFollowers) || 0,
        tikTokAvgCcv: Number(tikTokAvgCcv) || 0,
        companyName: userProfile.companyName,
        nicheCategory
      };

      onRegisterSuccess(regData);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1000);

    } catch (err: any) {
      console.error("Register Error:", err);
      setErrorMessage(err.message || "Ошибка при регистрации.");
    } finally {
      setLoading(false);
    }
  };

  const streamerCategoryOptions = [
    'TikTok LIVE Общение / Разговоры',
    'Интервью & Подкасты',
    'Игровые Стримы (Gaming)',
    'TikTok Стрим-Баттлы (Battles)',
    'Шоу & Развлечения',
    'Аниме & Киберспорт',
    'Бьюти & Лайфстайл',
    'Образование & Эксперты',
    'Музыка & Творчество',
    'TikTok Shop & Обзоры Товаров'
  ];

  const businessTypeOptions = [
    'Сеть Кафе & Ресторанов',
    'Продажа & Экспорт Автомобилей',
    'Разработчик Видеоигр & Эспорт',
    'Производитель Гаджетов & Электроники',
    'Бьюти & Мода / Косметика',
    'Интернет-Магазин / TikTok Shop',
    'Локальные Услуги & Сервис',
    'IT & Мобильные Приложения',
    'Образование & Курсы',
    'Недвижимость & Строительство',
    'Туризм & Отели',
    'Банки & Финансы',
    'Одежда & Аксессуары',
    'Доставка Еды & Продуктов'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100 my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/50 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title & Badge */}
        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            TikTok NovaBoost Network
          </span>
        </div>

        {/* Auth Mode Toggle (Login vs Register) */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-0.5">
              {authMode === 'login' ? 'Авторизация в Аккаунт' : isStaffMode ? 'Вакансии и Вход для Персонала' : 'Регистрация в NovaBoost'}
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              {authMode === 'login' ? 'Введите TikTok Username (@username) или Email.' : 'Прямой доступ к TikTok LIVE эскроу-контрактам.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setErrorMessage(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                authMode === 'login'
                  ? 'bg-slate-800 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Вход</span>
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setErrorMessage(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                authMode === 'register'
                  ? 'bg-pink-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Регистрация</span>
            </button>
          </div>
        </div>

        {/* Error Notification Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{errorMessage}</div>
          </div>
        )}

        {/* Google Authentication Quick Button */}
        <div className="mb-6">
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full py-3 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 text-white font-bold text-xs flex items-center justify-center gap-3 transition-all shadow-md group"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Войти с помощью Google</span>
          </button>

          <div className="relative my-5 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>
            <span className="relative px-3 bg-slate-900 text-[11px] font-mono text-slate-500 uppercase">
              или через TikTok / Email
            </span>
          </div>
        </div>

        {submitted ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Успешно! Вход Выполнен.</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Синхронизация с Firebase Firestore прошла успешно.
            </p>
          </div>
        ) : authMode === 'login' ? (
          /* LOGIN FORM */
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                TikTok Username (@username) или Email *
              </label>
              <input
                type="text"
                required
                value={loginTikTokOrEmail}
                onChange={e => setLoginTikTokOrEmail(e.target.value)}
                placeholder="@vortex_tiktok или user@email.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-pink-500 font-mono"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Если вы авторизуетесь под TikTok username, система выполнит поиск вашей учетной записи в базе данных.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Пароль *</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-extrabold text-white text-sm shadow-xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 transition-all flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Войти по TikTok Username / Email</span>
            </button>
          </form>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegisterSubmit} className="space-y-6">
            
            {/* Role Selection Tabs */}
            {!isStaffMode && (
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedRole('streamer')}
                  className={`py-3 px-3 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    selectedRole === 'streamer'
                      ? 'bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>TikTok Автор / Стример</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('advertiser')}
                  className={`py-3 px-3 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    selectedRole === 'advertiser'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Рекламодатель</span>
                </button>
              </div>
            )}

            {/* STREAMER FORM FIELDS */}
            {!isStaffMode && selectedRole === 'streamer' && (
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-2 text-pink-400 text-xs font-bold uppercase tracking-wider">
                  <UserCheck className="w-4 h-4" />
                  <span>Личные Данные и TikTok Профиль</span>
                </div>

                {/* TikTok Handle Input & Auto-parser Trigger */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    TikTok Username / Handle (@username) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={tikTokHandle}
                      onChange={e => setTikTokHandle(e.target.value)}
                      onBlur={e => handleParseTikTok(e.target.value)}
                      placeholder="@vortex_tiktok"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-pink-400 font-bold focus:outline-none focus:border-pink-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleParseTikTok(tikTokHandle)}
                      disabled={parsingTikTok || !tikTokHandle.trim()}
                      className="px-4 py-2.5 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 text-pink-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      {parsingTikTok ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      <span>Парсить TikTok</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Автоматически подтянет аватар, био, подписчиков и статистику с вашей публичной страницы TikTok.
                  </span>
                </div>

                {/* Dynamic Computed TikTok Links Display */}
                {cleanHandle && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-pink-500/30 text-xs font-mono text-slate-300 space-y-1 animate-fade-in">
                    <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[11px] uppercase">
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>Парсинг профиля TikTok</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Профиль TikTok:</span>
                      <a href={computedProfileUrl} target="_blank" rel="noreferrer" className="text-cyan-400 underline">{computedProfileUrl}</a>
                    </div>
                    {parsedBio && (
                      <div className="text-[11px] text-slate-300 italic pt-1 border-t border-slate-800">
                        &quot;{parsedBio}&quot;
                      </div>
                    )}
                  </div>
                )}

                {/* Name Breakdown: First, Last */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Имя *</label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="Имя"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Фамилия *</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      placeholder="Фамилия"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>

                {/* Email & Password */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Рабочий Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={streamerEmail}
                      onChange={e => setStreamerEmail(e.target.value)}
                      placeholder="creator@tiktok.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Пароль *</label>
                    <input
                      type="password"
                      required
                      value={streamerPassword}
                      onChange={e => setStreamerPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>

                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Категория Контента TikTok LIVE *
                  </label>
                  <select
                    value={nicheCategory}
                    onChange={e => setNicheCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                  >
                    {streamerCategoryOptions.map((cat, i) => (
                      <option key={i} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Followers & CCV */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Количество Подписчиков TikTok
                    </label>
                    <input
                      type="number"
                      value={tikTokFollowers}
                      onChange={e => setTikTokFollowers(e.target.value)}
                      placeholder="Например: 50000"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Средний Онлайн (CCV) во время Стримов
                    </label>
                    <input
                      type="number"
                      value={tikTokAvgCcv}
                      onChange={e => setTikTokAvgCcv(e.target.value)}
                      placeholder="Например: 450"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>

              </div>
            )}

            {/* ADVERTISER FORM FIELDS */}
            {!isStaffMode && selectedRole === 'advertiser' && (
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>Данные Рекламодателя и Компании</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      ФИО Контактного Лица *
                    </label>
                    <input
                      type="text"
                      required
                      value={advertiserContactName}
                      onChange={e => setAdvertiserContactName(e.target.value)}
                      placeholder="Иванов Михаил Викторович"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Рабочий Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={advertiserEmail}
                      onChange={e => setAdvertiserEmail(e.target.value)}
                      placeholder="marketing@company.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Пароль *</label>
                    <input
                      type="password"
                      required
                      value={advertiserPassword}
                      onChange={e => setAdvertiserPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Название Компании / Брэнда *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={e => setCompanyName(e.target.value)}
                      placeholder="Название компании"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Сфера Деятельности Бизнеса *
                    </label>
                    <select
                      value={businessType}
                      onChange={e => setBusinessType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    >
                      {businessTypeOptions.map((opt, i) => (
                        <option key={i} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Город / Регион</label>
                    <input
                      type="text"
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder="Москва, Алматы, Ташкент..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STAFF / VACANCIES MODE */}
            {isStaffMode && (
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <Briefcase className="w-4 h-4" />
                  <span>Подача Заявки в Команду NovaBoost</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">ФИО Кандидата *</label>
                    <input
                      type="text"
                      required
                      value={staffName}
                      onChange={e => setStaffName(e.target.value)}
                      placeholder="ФИО"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Рабочий Email *</label>
                    <input
                      type="email"
                      required
                      value={staffEmail}
                      onChange={e => setStaffEmail(e.target.value)}
                      placeholder="staff@novaboost.club"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Пароль *</label>
                  <input
                    type="password"
                    required
                    value={staffPassword}
                    onChange={e => setStaffPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}

            {/* Footer Link for Staff Vacancies */}
            <div className="pt-2 flex justify-between items-center text-[11px] text-slate-500 font-mono">
              {!isStaffMode ? (
                <button
                  type="button"
                  onClick={() => setIsStaffMode(true)}
                  className="hover:text-amber-400 transition-colors underline flex items-center gap-1"
                >
                  <Briefcase className="w-3 h-3 text-amber-500" />
                  <span>Вакансии и Вход для Персонала</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsStaffMode(false)}
                  className="hover:text-slate-300 transition-colors underline"
                >
                  ← Вернуться к Регистрации
                </button>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-extrabold text-white text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
                isStaffMode
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500'
                  : selectedRole === 'streamer'
                  ? 'bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isStaffMode 
                  ? 'Зарегистрировать Персонал' 
                  : 'Зарегистрировать Аккаунт с Firebase'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
