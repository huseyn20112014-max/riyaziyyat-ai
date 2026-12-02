"use client";

import React, { useState, useEffect } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  auth,
  loginWithGoogle,
  logoutUser,
  saveLessonResultToDB,
  fetchUserResultsFromDB,
  SavedLessonResult,
} from "./firebase";

export interface Question {
  id: number;
  level: "Asan" | "Orta" | "Çətin";
  points: number;
  question: string;
  options: string[];
  correctIndex: number;
  solution: string;
}

export interface Lesson {
  id: string;
  title: string;
  page?: string;
  detailedTheory: string;
  simpleReExplanation: string;
  questions: Question[];
}

export interface Chapter {
  id: number;
  title: string;
  lessons: Lesson[];
}

export interface GradeCurriculum {
  grade: number;
  label: string;
  chapters: Chapter[];
}

function createChapterLessons(
  prefix: string,
  chapterName: string,
  items: { title: string; page: string }[]
): Lesson[] {
  return items.map((item, idx) => ({
    id: `${prefix}-l${idx + 1}`,
    title: item.title,
    page: `Səh. ${item.page}`,
    detailedTheory: `${chapterName} bölməsinin "${item.title}" (${item.page}-cı səhifə) mövzusu üzrə ətraflı qayda izahı burada yerləşəcək.`,
    simpleReExplanation: `"${item.title}" mövzusunu sadə dillə yadda saxlamaq üçün əsas qaydanı addım-addım tətbiq edin və nümunə misalları təkrarlayın.`,
    questions: [
      {
        id: 1,
        level: "Asan",
        points: 10,
        question: `"${item.title}" mövzusu üzrə əsas anlayış hansı səhifədə başlayır?`,
        options: [
          `Səh. ${item.page}`,
          `Səh. ${Number(item.page) + 5 || item.page}`,
          "Səh. 1",
          "Səh. 243",
        ],
        correctIndex: 0,
        solution: `Mündəricata əsasən "${item.title}" mövzusu ${item.page}-cı səhifədə yerləşir.`,
      },
    ],
  }));
}

const grade9Chapters: Chapter[] = [
  {
    id: 1,
    title: "1. n-ci dərəcədən kök. Rasional üstlü qüvvət",
    lessons: createChapterLessons("g9-c1", "n-ci dərəcədən kök. Rasional üstlü qüvvət", [
      { title: "Həqiqi ədədlər", page: "6" },
      { title: "Ədəd oxu", page: "7" },
      { title: "Həqiqi ədədin mütləq qiyməti", page: "9" },
      { title: "Ədədi çoxluqlar və təqdim formaları", page: "10" },
      { title: "n-ci dərəcədən kök", page: "12" },
      { title: "n-ci dərəcədən kökün xassələri", page: "16" },
      { title: "Vuruğun kök işarəsi altından çıxarılması", page: "18" },
      { title: "Vuruğun kök işarəsi altına daxil edilməsi", page: "19" },
      { title: "Rasional üstlü qüvvət", page: "21" },
      { title: "Rasional üstlü qüvvətin xassələri", page: "22" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "26" },
    ]),
  },
  {
    id: 2,
    title: "2. Çevrə",
    lessons: createChapterLessons("g9-c2", "Çevrə", [
      { title: "Mərkəzi bucaq. Çevrə qövsü", page: "28" },
      { title: "Qövsün uzunluğu", page: "30" },
      { title: "Vətərin xassələri", page: "31" },
      { title: "Çevrə daxilinə çəkilmiş bucaq", page: "36" },
      { title: "Çevrəyə toxunan", page: "39" },
      { title: "Çevrəyə çəkilmiş toxunanlar və kəsənlər arasındakı bucaqlar", page: "42" },
      { title: "Çevrədə vətər və kəsənlərin parçalarının mütənasibliyi", page: "46" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "49" },
    ]),
  },
  {
    id: 3,
    title: "3. Funksiyalar. Qrafiklər",
    lessons: createChapterLessons("g9-c3", "Funksiyalar. Qrafiklər", [
      { title: "Kvadratik funksiya və onun qrafiki", page: "51" },
      { title: "Kvadratik funksiyanın müxtəlif formalarda təqdimi", page: "57" },
      { title: "y = ax² + bx + c funksiyasının qrafikinin qurulması", page: "62" },
      { title: "y = ax² + bx + c funksiyasının araşdırılması", page: "64" },
      { title: "Kvadratik funksiyanın tətbiqi ilə məsələ həlli", page: "67" },
      { title: "y = |x| funksiyası və onun qrafiki", page: "70" },
      { title: "y = x³ funksiyası və onun qrafiki", page: "74" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "75" },
    ]),
  },
  {
    id: 4,
    title: "4. Çevrənin tənliyi",
    lessons: createChapterLessons("g9-c4", "Çevrənin tənliyi", [
      { title: "İki nöqtə arasındakı məsafə düsturu", page: "77" },
      { title: "Çevrənin tənliyi", page: "82" },
      { title: "Çevrə üzərindəki nöqtələrin koordinatları və triqonometrik nisbətlər", page: "87" },
      { title: "Dairə sektoru və seqmentinin sahəsi", page: "90" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "92" },
    ]),
  },
  {
    id: 5,
    title: "5. Tənliklər. Tənliklər sistemi",
    lessons: createChapterLessons("g9-c5", "Tənliklər. Tənliklər sistemi", [
      { title: "Yüksək dərəcəli tənliklər", page: "94" },
      { title: "Rasional tənliklər. Rasional tənliklərin tətbiqi ilə məsələ həlli", page: "97" },
      { title: "Modullu tənliklər", page: "100" },
      { title: "İrrasional tənliklər", page: "103" },
      { title: "Tənliklər sistemi", page: "106" },
      { title: "Bir tənliyi birdərəcəli, digəri ikidərəcəli olan tənliklər sistemi", page: "107" },
      { title: "Tənliklər sisteminin cəbri üsulla həlli", page: "109" },
      { title: "Hər iki tənliyi ikidərəcəli olan tənliklər sistemi", page: "112" },
      { title: "Tənliklər sisteminə gətirilən məsələlər həlli", page: "114" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "116" },
    ]),
  },
  {
    id: 6,
    title: "6. Çoxbucaqlılar",
    lessons: createChapterLessons("g9-c6", "Çoxbucaqlılar", [
      { title: "Çoxbucaqlılar", page: "118" },
      { title: "Qabarıq çoxbucaqlının daxili və xarici bucaqlarının cəmi", page: "120" },
      { title: "Çevrənin daxilinə və xaricinə çəkilmiş çoxbucaqlılar", page: "123" },
      { title: "Üçbucağın daxilinə və xaricinə çəkilmiş çevrələr", page: "123" },
      { title: "Çevrənin daxilinə və xaricinə çəkilmiş dördbucaqlının xassələri", page: "127" },
      { title: "Düzgün çoxbucaqlının daxilinə və xaricinə çəkilmiş çevrələr", page: "129" },
      { title: "Düzgün çoxbucaqlının sahəsi", page: "132" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "137" },
    ]),
  },
  {
    id: 7,
    title: "7. Bərabərsizliklər",
    lessons: createChapterLessons("g9-c7", "Bərabərsizliklər", [
      { title: "Xətti bərabərsizliklər sistemi. Bərabərsizliklər heyəti", page: "139" },
      { title: "Modullu bərabərsizliklər", page: "143" },
      { title: "Kvadrat bərabərsizliklər", page: "145" },
      { title: "İntervallar üsulu", page: "153" },
      { title: "Rasional bərabərsizliklərin intervallar üsulu ilə həlli", page: "155" },
      { title: "İrrasional bərabərsizliklər", page: "157" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "159" },
    ]),
  },
  {
    id: 8,
    title: "8. Vektorlar",
    lessons: createChapterLessons("g9-c8", "Vektorlar", [
      { title: "Vektorlar", page: "162" },
      { title: "Dekart koordinat müstəvisində vektorlar", page: "164" },
      { title: "Vektorun istiqaməti. Meyil bucağı", page: "167" },
      { title: "Triqonometrik nisbətlər və vektorun komponentləri", page: "169" },
      { title: "Vektorların toplanması və çıxılması", page: "171" },
      { title: "Kollinear vektorların toplanması", page: "171" },
      { title: "Kollinear olmayan vektorların toplanması və çıxılması", page: "173" },
      { title: "Vektorların komponentlərindən istifadə etməklə toplanması", page: "177" },
      { title: "Vektorun ədədə vurulması", page: "179" },
      { title: "Komponentləri ilə verilmiş vektorlar üzərində əməllər", page: "181" },
      { title: "Paralel köçürmə", page: "182" },
      { title: "Hərəkət və konqruyent fiqurlar", page: "185" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "188" },
    ]),
  },
  {
    id: 9,
    title: "9. Ədədi ardıcıllıqlar",
    lessons: createChapterLessons("g9-c9", "Ədədi ardıcıllıqlar", [
      { title: "Ədədi ardıcıllıq", page: "190" },
      { title: "Ədədi silsilə", page: "194" },
      { title: "Ədədi silsilənin n-ci həddinin düsturu", page: "195" },
      { title: "Ədədi silsilənin xassələri", page: "199" },
      { title: "Ədədi silsilənin ilk n həddinin cəmi düsturu", page: "201" },
      { title: "Həndəsi silsilə", page: "205" },
      { title: "Həndəsi silsilənin n-ci həddinin düsturu", page: "207" },
      { title: "Həndəsi silsilənin xassələri", page: "210" },
      { title: "Həndəsi silsilənin ilk n həddinin cəmi düsturu", page: "211" },
      { title: "Sonsuz azalan həndəsi silsilənin cəmi", page: "214" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "216" },
    ]),
  },
  {
    id: 10,
    title: "10. Məlumatın təqdimi. Birləşmələr. Ehtimal",
    lessons: createChapterLessons("g9-c10", "Məlumatın təqdimi. Birləşmələr. Ehtimal", [
      { title: "Tezlik paylanması cədvəli", page: "218" },
      { title: "Nisbi tezlik", page: "220" },
      { title: "Tezlik histoqramı. Tezlik poliqonu", page: "222" },
      { title: "Tezlik paylanmasına görə ədədi orta", page: "226" },
      { title: "Birləşmələr", page: "228" },
      { title: "Permutasiya-yerdəyişmə, Pₙ", page: "229" },
      { title: "Təkrarlı permutasiyalar", page: "230" },
      { title: "Permutasiya-yerləşdirmə, Aₙᵏ", page: "231" },
      { title: "Kombinezon, Cₙᵏ", page: "233" },
      { title: "Ehtimalın hesablanmasına aid məsələ həlli", page: "235" },
      { title: "Bölmə üzrə ümumiləşdirici tapşırıqlar", page: "241" },
      { title: "Ümumiləşdirici tapşırıqlar", page: "243" },
    ]),
  },
];

export const gradesData: GradeCurriculum[] = [
  { grade: 5, label: "5-ci Sinif", chapters: [] },
  { grade: 6, label: "6-cı Sinif", chapters: [] },
  { grade: 7, label: "7-ci Sinif", chapters: [] },
  { grade: 8, label: "8-ci Sinif", chapters: [] },
  { grade: 9, label: "9-cu Sinif", chapters: grade9Chapters },
  { grade: 10, label: "10-cu Sinif", chapters: [] },
  { grade: 11, label: "11-ci Sinif", chapters: [] },
];

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [loginError, setLoginError] = useState<string>("");
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<null | (() => void)>(null);

  // Mündəricatdakı 10 bölmə dərhal açılsın deyə 9-cu sinif (indeks 4) seçilir
  const initialGrade = gradesData[4];
  const [selectedGradeObj, setSelectedGradeObj] =
    useState<GradeCurriculum>(initialGrade);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(
    initialGrade.chapters[0] || null
  );
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(
    initialGrade.chapters[0]?.lessons[0] || null
  );

  const [mode, setMode] = useState<"preview" | "theory" | "quiz" | "result">(
    "preview"
  );
  const [answers, setAnswers] = useState<{ [questionId: number]: number }>({});
  const [score, setScore] = useState<number>(0);

  const [userResults, setUserResults] = useState<{
    [lessonId: string]: SavedLessonResult;
  }>({});
  const [dbStatus, setDbStatus] = useState<string>("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const saved = await fetchUserResultsFromDB(currentUser.uid);
        setUserResults(saved);
        setShowAuthModal(false);
        if (pendingAction) {
          const actionToRun = pendingAction;
          setPendingAction(null);
          actionToRun();
        }
      } else {
        setUserResults({});
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [pendingAction]);

  const resetLessonState = () => {
    setMode("preview");
    setAnswers({});
    setScore(0);
    setDbStatus("");
  };

  const handleSelectGrade = (gradeObj: GradeCurriculum) => {
    setSelectedGradeObj(gradeObj);
    const firstChapter = gradeObj.chapters[0] || null;
    const firstLesson = firstChapter?.lessons[0] || null;
    setSelectedChapter(firstChapter);
    setSelectedLesson(firstLesson);
    resetLessonState();
  };

  const handleSelectChapter = (chapter: Chapter) => {
    setSelectedChapter(chapter);
    setSelectedLesson(chapter.lessons[0] || null);
    resetLessonState();
  };

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    resetLessonState();
  };

  const requireLoginThenRun = (action: () => void) => {
    if (user) {
      action();
    } else {
      setLoginError("");
      setPendingAction(() => action);
      setShowAuthModal(true);
    }
  };

  const handleStartLearning = () => {
    requireLoginThenRun(() => {
      setMode("theory");
    });
  };

  const handleStartQuiz = () => {
    requireLoginThenRun(() => {
      setMode("quiz");
    });
  };

  const handleGoogleLogin = async () => {
    setLoginError("");
    const loggedInUser = await loginWithGoogle();
    if (!loggedInUser) {
      setLoginError(
        "Google ilə giriş alınmadı. Firebase ayarlarını və pop-up icazəsini yoxlayın."
      );
    }
  };

  const handleOptionSelect = (questionId: number, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const calculateResults = async () => {
    if (!selectedLesson || !selectedChapter) return;

    let totalScore = 0;
    selectedLesson.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        totalScore += q.points;
      }
    });
    setScore(totalScore);
    setMode("result");
    window.scrollTo({ top: 0, behavior: "smooth" });

 if (user) {
  const uid = user.uid;
  setDbStatus("Nəticə bazaya yazılır...");

  const prevEntry = userResults[selectedLesson.id] as
    | { score?: number; attempts?: number }
    | undefined;
  const nextAttempts = (prevEntry?.attempts ?? 0) + 1;
  const bestScore = Math.max(prevEntry?.score ?? 0, totalScore);

  await saveLessonResultToDb(uid, selectedLesson.id);

  setUserResults((prev) => ({
    ...prev,
    [selectedLesson.id]: {
      ...(prev[selectedLesson.id] ?? {}),
      score: bestScore,
      attempts: nextAttempts,
    },
  }));

  setDbStatus(
    `Bazaya yadda saxlandı (Ən yüksək bal: ${bestScore}/100, Cəhd sayı: ${nextAttempts})`
  );
}

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = selectedLesson?.questions.length || 0;
  const savedCurrentLesson = selectedLesson
    ? userResults[selectedLesson.id]
    : undefined;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/60 via-white to-slate-50 text-slate-900 flex flex-col">
      {/* Yuxarı Naviqasiya Paneli: Siniflər + Daxil ol */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-blue-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="flex items-center gap-2 mr-1">
              <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                π
              </span>
              <span className="text-base md:text-lg font-extrabold tracking-tight text-slate-900">
                Riyaziyyat <span className="text-blue-600">AI</span>
              </span>
            </div>

            <nav className="flex flex-wrap items-center gap-1.5">
              {gradesData.map((g) => {
                const isActive = selectedGradeObj.grade === g.grade;
                return (
                  <button
                    key={g.grade}
                    onClick={() => handleSelectGrade(g)}
                    className={`px-3 py-1.5 rounded-xl text-xs md:text-[13px] font-semibold tracking-tight transition cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-blue-50/80 text-blue-900 hover:bg-blue-100"
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {authLoading ? (
              <span className="text-xs font-medium text-blue-600 px-3 py-1.5">
                Yoxlanılır...
              </span>
            ) : user ? (
              <>
                <span className="hidden sm:inline text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl max-w-[190px] truncate">
                  {user.displayName || user.email}
                </span>
                <button
                  onClick={async () => {
                    await logoutUser();
                    setMode("preview");
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs md:text-[13px] font-semibold bg-white text-blue-700 border border-blue-200 hover:bg-blue-50 transition cursor-pointer"
                >
                  Çıxış
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setLoginError("");
                  setShowAuthModal(true);
                }}
                className="px-4 py-2 rounded-xl text-xs md:text-[13px] font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-xs transition cursor-pointer flex items-center gap-2"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-blue-600 text-xs font-extrabold">
                  G
                </span>
                <span>Daxil ol</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Əsas Konteyner */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Sol Bölmələr Paneli */}
        <aside className="w-full lg:w-80 bg-white rounded-2xl border border-blue-100/90 shadow-xs p-4 sm:p-5 shrink-0 h-fit">
          <div className="pb-3.5 mb-3.5 border-b border-blue-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold tracking-tight text-blue-950">
              {selectedGradeObj.label} — Bölmələr
            </h2>
            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
              {selectedGradeObj.chapters.length} bölmə
            </span>
          </div>

          {selectedGradeObj.chapters.length === 0 ? (
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-600 leading-relaxed">
              {selectedGradeObj.label} üçün mövzular hələ əlavə edilməyib.
            </div>
          ) : (
            <div className="space-y-1.5">
              {selectedGradeObj.chapters.map((chapter) => {
                const passedInChapter = chapter.lessons.filter(
                  (l) => userResults[l.id]?.passed
                ).length;
                const isSelected = selectedChapter?.id === chapter.id;

                return (
                  <button
                    key={chapter.id}
                    onClick={() => handleSelectChapter(chapter)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] leading-snug transition cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? "bg-blue-600 text-white font-semibold shadow-xs"
                        : "text-slate-700 hover:bg-blue-50/80 hover:text-blue-950 font-medium"
                    }`}
                  >
                    <span>{chapter.title}</span>
                    {user && (
                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold shrink-0 ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-blue-50 text-blue-800"
                        }`}
                      >
                        {passedInChapter}/{chapter.lessons.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Sağ Dərslər və Mövzu Sahəsi */}
        <main className="flex-1 min-w-0">
          {/* Bölmənin Mövzuları */}
          <div className="bg-white rounded-2xl border border-blue-100/90 shadow-xs p-5 sm:p-6 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                {selectedChapter
                  ? `${selectedChapter.title} — Mövzular`
                  : `${selectedGradeObj.label} — Mövzular`}
              </h3>
              {selectedChapter && (
                <span className="text-xs font-semibold text-slate-500">
                  {selectedChapter.lessons.length} mövzu
                </span>
              )}
            </div>

            {!selectedChapter || selectedChapter.lessons.length === 0 ? (
              <p className="text-sm text-slate-500">
                Bu bölmədə hələ mövzu yoxdur.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedChapter.lessons.map((lesson) => {
                  const res = userResults[lesson.id];
                  const isSelected = selectedLesson?.id === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => handleSelectLesson(lesson)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition border cursor-pointer flex items-center gap-2 ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 font-semibold shadow-xs"
                          : "bg-white text-slate-800 border-blue-100 hover:bg-blue-50/70 hover:border-blue-200"
                      }`}
                    >
                      <span>{lesson.title}</span>
                      {lesson.page && (
                        <span
                          className={`text-[11px] font-mono ${
                            isSelected ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {lesson.page}
                        </span>
                      )}
                      {user && res && (
                        <span
                          className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold ${
                            isSelected
                              ? "bg-white/25 text-white"
                            : res.score >= 30
                              ? "bg-blue-100 text-blue-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {res.score} bal
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Seçilmiş Mövzu Kartı */}
          {selectedLesson ? (
            <div className="bg-white rounded-2xl border border-blue-100/90 shadow-xs p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                      {selectedGradeObj.label}
                    </span>
                    {selectedChapter && (
                      <span className="text-xs font-medium text-slate-500">
                        {selectedChapter.title}
                      </span>
                    )}
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                    {selectedLesson.title}
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  {user && savedCurrentLesson && (
                    <span className="text-xs font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1.5 rounded-full">
                      Ən yüksək bal: {savedCurrentLesson.score}/100
                    </span>
                  )}
                  {selectedLesson.page && (
                    <span className="text-xs font-mono font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full">
                      {selectedLesson.page}
                    </span>
                  )}
                </div>
              </div>

              {mode === "preview" && (
                <div className="rounded-2xl bg-gradient-to-br from-blue-50/80 to-white border border-blue-100 p-6">
                  <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed mb-5">
                    Bu mövzunu seçdiniz. Dərsin qayda izahını açmaq, test
                    işləmək və nəticələrinizi bazada saxlamaq üçün{" "}
                    <strong className="text-blue-950">Dərsi öyrən</strong>{" "}
                    düyməsini sıxın.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleStartLearning}
                      className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 shadow-xs transition cursor-pointer"
                    >
                      Dərsi öyrən →
                    </button>
                    <button
                      onClick={handleStartQuiz}
                      className="px-5 py-3 rounded-xl bg-white text-blue-700 border border-blue-200 font-semibold text-sm hover:bg-blue-50 transition cursor-pointer"
                    >
                      Birbaşa testə keç
                    </button>
                  </div>
                </div>
              )}

              {user && mode !== "preview" && (
                <div className="flex flex-wrap gap-2.5 border-b border-blue-100 pb-4 mb-6">
                  <button
                    onClick={() => setMode("theory")}
                    className={`px-4 py-2 rounded-xl font-semibold text-sm cursor-pointer transition ${
                      mode === "theory"
                        ? "bg-blue-600 text-white"
                        : "bg-blue-50 text-blue-900 hover:bg-blue-100"
                    }`}
                  >
                    1. Ətraflı Qayda
                  </button>
                  <button
                    onClick={() => setMode("quiz")}
                    className={`px-4 py-2 rounded-xl font-semibold text-sm cursor-pointer transition ${
                      mode === "quiz"
                        ? "bg-blue-600 text-white"
                        : "bg-blue-50 text-blue-900 hover:bg-blue-100"
                    }`}
                  >
                    2. Test ({totalQuestions} Sual)
                  </button>
                </div>
              )}

              {user && mode === "theory" && (
                <div>
                  <div className="bg-blue-50/40 p-6 rounded-2xl border border-blue-100 whitespace-pre-line text-[15px] leading-7 text-slate-800">
                    {selectedLesson.detailedTheory}
                  </div>
                  <button
                    onClick={() => setMode("quiz")}
                    className="mt-6 w-full py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-xs cursor-pointer"
                  >
                    Qaydanı oxudum, Testə başla →
                  </button>
                </div>
              )}

              {user && mode === "quiz" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-sm text-blue-950 bg-blue-50/90 border border-blue-100 px-4 py-3 rounded-xl">
                    <span>
                      Cavablandırılmış suallar:{" "}
                      <strong className="font-mono">
                        {answeredCount} / {totalQuestions}
                      </strong>
                    </span>
                    <span className="font-mono text-xs sm:text-sm">
                      Keçid balı: 30
                    </span>
                  </div>

                  {selectedLesson.questions.map((q, index) => (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl border border-blue-100 bg-white"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                        <span className="font-bold text-slate-800 text-sm">
                          Sual {index + 1}.
                        </span>
                        <div className="flex gap-2">
                          <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-blue-50 text-blue-800">
                            {q.level}
                          </span>
                          <span className="text-xs font-mono bg-blue-600 text-white px-2.5 py-1 rounded-full font-semibold">
                            {q.points} bal
                          </span>
                        </div>
                      </div>

                      <p className="text-slate-900 font-semibold text-[15px] leading-relaxed mb-4">
                        {q.question}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {q.options.map((opt, optIdx) => (
                          <button
                            key={optIdx}
                            onClick={() => handleOptionSelect(q.id, optIdx)}
                            className={`p-3 text-left rounded-xl border text-sm transition cursor-pointer ${
                              answers[q.id] === optIdx
                                ? "border-blue-600 bg-blue-50 text-blue-950 font-bold"
                                : "border-slate-200 bg-white text-slate-800 hover:bg-blue-50/40"
                            }`}
                          >
                            <span className="font-mono font-bold mr-1.5">
                              {String.fromCharCode(65 + optIdx)})
                            </span>
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={calculateResults}
                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-xs cursor-pointer"
                  >
                    Testi Bitir və Balı Hesabla
                  </button>
                </div>
              )}

              {user && mode === "result" && (
                <div className="space-y-6">
                  <div
                    className={`p-6 rounded-2xl border text-center ${
                      score < 30
                        ? "bg-amber-50 border-amber-300 text-amber-950"
                        : "bg-blue-50 border-blue-200 text-blue-950"
                    }`}
                  >
                    <h2 className="text-3xl font-mono font-extrabold mb-2">
                      Topladığınız Bal: {score}
                    </h2>
                    {score < 30 ? (
                      <p className="font-medium text-amber-900 text-sm sm:text-base">
                        Balınız 30-dan aşağı olduğu üçün mövzu aşağıda
                        sadələşdirilmiş şəkildə yenidən izah olunur:
                      </p>
                    ) : (
                      <p className="font-medium text-blue-800 text-sm sm:text-base">
                        Təbriklər! 30 balı keçdiniz və mövzunu mənimsədiniz.
                      </p>
                    )}
                    {dbStatus && (
                      <p className="text-xs mt-3 opacity-85 font-medium">
                        {dbStatus}
                      </p>
                    )}
                  </div>

                  {score < 30 && (
                    <div className="p-6 rounded-2xl bg-amber-50 border border-amber-300">
                      <h3 className="text-lg font-extrabold text-amber-950 mb-3">
                        Dərsin Sadələşdirilmiş Yenidən İzahı:
                      </h3>
                      <div className="whitespace-pre-line text-amber-950 text-[15px] leading-7 mb-5">
                        {selectedLesson.simpleReExplanation}
                      </div>
                      <button
                        onClick={() => {
                          setAnswers({});
                          setMode("quiz");
                        }}
                        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition cursor-pointer"
                      >
                        Yenidən izahı oxudum, Testi təkrar işlə
                      </button>
                    </div>
                  )}

                  <div className="space-y-3.5">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Sualların İzahlı Həlləri:
                    </h3>
                    {selectedLesson.questions.map((q, idx) => {
                      const isCorrect = answers[q.id] === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className={`p-4 rounded-xl border ${
                            isCorrect
                              ? "border-blue-200 bg-blue-50/40"
                              : "border-slate-200 bg-slate-50"
                          }`}
                        >
                          <p className="font-semibold text-slate-900 text-sm sm:text-[15px]">
                            {idx + 1}. {q.question}{" "}
                            <span className="font-mono text-xs ml-1">
                              ({isCorrect ? `+${q.points} bal` : "0 bal"})
                            </span>
                          </p>
                          <p className="text-sm text-slate-700 mt-1.5">
                            <strong>Doğru cavab:</strong>{" "}
                            {q.options[q.correctIndex]}
                          </p>
                          <p className="text-sm text-blue-900 mt-1">
                            <strong>İzah:</strong> {q.solution}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-8 text-center text-slate-500">
              Bu sinifdə hələ mövzu əlavə edilməyib.
            </div>
          )}
        </main>
      </div>

      {/* Hesaba Daxil Ol Modalı */}
      {showAuthModal && !user && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-blue-100 shadow-xl p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
                  Hesaba giriş tələb olunur
                </span>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 mt-1">
                  Dərsi öyrənmək üçün daxil olun
                </h2>
              </div>
              <button
                onClick={() => {
                  setShowAuthModal(false);
                  setPendingAction(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold px-2 cursor-pointer"
                aria-label="Bağla"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              <strong className="text-slate-900">
                {selectedLesson?.title || "Seçilmiş mövzu"}
              </strong>{" "}
              dərsinin izahını açmaq, testləri işləmək və ballarınızı yadda
              saxlamaq üçün Google hesabınızla daxil olun.
            </p>

            <button
              onClick={handleGoogleLogin}
              className="w-full py-3 px-5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-3 shadow-xs cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white text-blue-600 font-extrabold text-sm">
                G
              </span>
              <span>Google ilə daxil ol</span>
            </button>

            {loginError && (
              <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {loginError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
}
