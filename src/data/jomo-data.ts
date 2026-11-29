export type ArchetypeId = 'A' | 'B' | 'C' | 'D';
export type GoalStatus = 'active' | 'vaulted_72h' | 'completed' | 'released';
export type GoalPhaseStatus = 'active' | 'completed' | 'locked';
export type PhaseReflectionMood = 'Vững hơn' | 'Vừa sức' | 'Hơi thử thách';
export type DurationLabel = '5 phút' | '10–15 phút' | '20 phút';

export interface MicroStep {
  id: string;
  title: string;
  durationLabel: DurationLabel;
  scheduleLabel: string;
  done: boolean;
  completedAt?: number;
}

export interface GoalPhaseReward {
  label: string;
  title: string;
  promoCode?: string;
  source?: 'ai' | 'fallback';
  unlockCondition: string;
  unlockedNote: string;
  items: string[];
}

export interface GoalPhase {
  id: string;
  index: 1 | 2 | 3;
  title: string;
  status: GoalPhaseStatus;
  steps: MicroStep[];
  reward: GoalPhaseReward;
  unlockedReward: boolean;
  reflectionMood?: PhaseReflectionMood;
}

export interface GoalItem {
  id: string;
  title: string;
  orientationTag: string;
  status: GoalStatus;
  createdAt: number;
  vaultedAt?: number;
  unlockAt?: number;
  filterSnapshot?: { s1: number; s2: number };
  phases: GoalPhase[];
  roadmapStatus?: 'idle' | 'loading' | 'ready' | 'fallback';
  /** @deprecated Legacy flat array migrated on rehydrate */
  steps?: MicroStep[];
}

export interface RestDayLog {
  dateISO: string;
  createdAt: number;
}

export interface UserProfile {
  name: string;
  archetype: ArchetypeId;
  scores: { sx: number; sy: number };
  orientations: [string, string, string];
  reminderTime: string;
  reminderEnabled: boolean;
  onboardingCompleted: boolean;
}

export interface AppState {
  profile: UserProfile | null;
  goals: GoalItem[];
  restDays: RestDayLog[];
  cooledFomoCount: number;
  demoTimeOffsetMs: number;
}

export interface OnboardingOption {
  key: 'A' | 'B' | 'C' | 'D';
  title: string;
  subtitle: string;
  score: 1 | 2 | 3 | 4;
}

export interface OnboardingQuestion {
  id: number;
  axis: 'X' | 'Y';
  stageTag: string;
  prompt: string;
  options: [OnboardingOption, OnboardingOption, OnboardingOption, OnboardingOption];
}

export interface ArchetypeConfig {
  id: ArchetypeId;
  name: string;
  maxSlots: 2 | 3;
  defaultDuration: DurationLabel;
  defaultDurationDisplay: string;
  badgeRatioPreview: string;
  portraitSrc: string;
  heroWideSrc: string;
  heroObjectPosition: string;
  ob05bDescription: string;
  pp01Subtitle: string;
  metrics: [
    { value: string; label: string },
    { value: string; label: string },
    { value: string; label: string },
  ];
}

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 1,
    axis: 'X',
    stageTag: 'ĐIỀU GÌ DẪN LỐI CHO BẠN?',
    prompt: 'Khuya rồi, thấy bạn cùng tuổi khoe việc mới hay kỹ năng hot, bạn nghĩ gì?',
    options: [
      {
        key: 'A',
        title: 'Xem thử có hợp gu mình không',
        subtitle: 'Tò mò xem mảng đó có chạm vào thứ mình quan tâm',
        score: 3,
      },
      {
        key: 'B',
        title: 'Thấy cần cập nhật sớm cho kịp',
        subtitle: 'Sợ nếu không tìm hiểu ngay sẽ dễ bị chậm nhịp',
        score: 1,
      },
      {
        key: 'C',
        title: 'Lướt qua, cứ theo nhịp sẵn có',
        subtitle: 'Mình đang quen với kế hoạch riêng nên ít để tâm',
        score: 4,
      },
      {
        key: 'D',
        title: 'Lưu lại xem có là chuẩn chung',
        subtitle: 'Muốn biết ngành có đang đòi hỏi kỹ năng đó không',
        score: 2,
      },
    ],
  },
  {
    id: 2,
    axis: 'X',
    stageTag: 'ĐIỀU GÌ DẪN LỐI CHO BẠN?',
    prompt: 'Nhìn lại 2–3 dự định gần nhất bạn muốn làm, lý do lớn nhất là gì?',
    options: [
      {
        key: 'A',
        title: 'Thấy xung quanh ai cũng đang học',
        subtitle: 'Nhiều người nhận xét đây là kỹ năng cần cho tương lai',
        score: 2,
      },
      {
        key: 'B',
        title: 'Mình tò mò và thấy hợp từ lâu',
        subtitle: 'Chạm đúng kiểu cuộc sống mà mình muốn hướng tới',
        score: 4,
      },
      {
        key: 'C',
        title: 'Muốn có thêm thành tích để yên tâm',
        subtitle: 'Cảm thấy ở tuổi này nên có vài cột mốc rõ ràng',
        score: 1,
      },
      {
        key: 'D',
        title: 'Gỡ trực tiếp một điểm đang vướng',
        subtitle: 'Tự nhận ra bản thân cần cải thiện ngay lúc này',
        score: 3,
      },
    ],
  },
  {
    id: 3,
    axis: 'X',
    stageTag: 'ĐIỀU GÌ DẪN LỐI CHO BẠN?',
    prompt: 'Nếu muốn chọn hướng đi hơi khác số đông hay kỳ vọng gia đình, bạn thấy sao?',
    options: [
      {
        key: 'A',
        title: 'Vẫn chọn hướng mình thấy hợp',
        subtitle: 'Sau đó chia sẻ dần để mọi người hiểu và yên tâm',
        score: 4,
      },
      {
        key: 'B',
        title: 'Khá băn khoăn, ưu tiên an toàn',
        subtitle: 'Thường nghiêng về lựa chọn được người thân ủng hộ',
        score: 1,
      },
      {
        key: 'C',
        title: 'Lắng nghe góp ý rồi tự chốt',
        subtitle: 'Xem ý kiến xung quanh như một góc nhìn tham khảo',
        score: 3,
      },
      {
        key: 'D',
        title: 'Chờ thấy người đi trước ổn mới thử',
        subtitle: 'Cần có vài ví dụ thực tế để thấy vững tâm hơn',
        score: 2,
      },
    ],
  },
  {
    id: 4,
    axis: 'X',
    stageTag: 'ĐIỀU GÌ DẪN LỐI CHO BẠN?',
    prompt: 'Cuối tuần nhìn lại, điều gì khiến bạn thấy tuần vừa rồi của mình ổn nhất?',
    options: [
      {
        key: 'A',
        title: 'Làm được nhiều đầu việc rõ ràng',
        subtitle: 'Thấy mình bắt kịp nhịp và không bị tụt lại phía sau',
        score: 1,
      },
      {
        key: 'B',
        title: 'Có thời gian cho việc mình thích',
        subtitle: 'Dù tiến độ còn nhỏ nhưng đúng thứ mình quan tâm',
        score: 3,
      },
      {
        key: 'C',
        title: 'Hoàn thành tròn vai việc được giao',
        subtitle: 'Đáp ứng tốt lịch chung hoặc điều mọi người trông đợi',
        score: 2,
      },
      {
        key: 'D',
        title: 'Giữ cân bằng làm và nghỉ vừa sức',
        subtitle: 'Đi theo đúng nhịp độ riêng mà không bị kiệt sức',
        score: 4,
      },
    ],
  },
  {
    id: 5,
    axis: 'X',
    stageTag: 'ĐIỀU GÌ DẪN LỐI CHO BẠN?',
    prompt: 'Hoàn thành một mục tiêu tâm đắc nhưng không kể với ai, bạn cảm thấy thế nào?',
    options: [
      {
        key: 'A',
        title: 'Hơi tiếc nhẹ nhưng vẫn thấy vui',
        subtitle: 'Không có người chia vui nhưng phần lớn vẫn hài lòng',
        score: 3,
      },
      {
        key: 'B',
        title: 'Thấy có ích, thêm động lực nếu chia sẻ',
        subtitle: 'Sự công nhận từ bên ngoài giúp mình thêm năng lượng',
        score: 2,
      },
      {
        key: 'C',
        title: 'Hoàn toàn bình thường và nhẹ nhõm',
        subtitle: 'Vì ngay từ đầu mình làm chủ yếu cho chính bản thân',
        score: 4,
      },
      {
        key: 'D',
        title: 'Hơi hụt nhẹ vì thiếu sự ghi nhận',
        subtitle: 'Ý kiến xung quanh giúp mình thấy nỗ lực đáng giá',
        score: 1,
      },
    ],
  },
  {
    id: 6,
    axis: 'Y',
    stageTag: 'CÁCH BẠN BẮT TAY VÀO VIỆC',
    prompt: 'Khi vừa nảy ra một ý định mới, trong 24 giờ đầu bạn thường làm gì?',
    options: [
      {
        key: 'A',
        title: 'Lên list việc và làm ngay bước đầu',
        subtitle: 'Muốn bắt tay vào ngay lập tức để giữ được đà hứng khởi',
        score: 4,
      },
      {
        key: 'B',
        title: 'Ghi chú lại để cân nhắc thêm',
        subtitle: 'Vẫn đang phân vân cùng vài ý định hay ho khác',
        score: 1,
      },
      {
        key: 'C',
        title: 'Chốt một khung giờ thử trong tuần',
        subtitle: 'Chọn sẵn một khoảng trống cụ thể để thử nghiêm túc',
        score: 3,
      },
      {
        key: 'D',
        title: 'Đọc thêm review rồi mới bắt đầu',
        subtitle: 'Hỏi vài người để chắc chắn hợp gu trước khi làm',
        score: 2,
      },
    ],
  },
  {
    id: 7,
    axis: 'Y',
    stageTag: 'CÁCH BẠN BẮT TAY VÀO VIỆC',
    prompt: 'Nhìn vào danh sách việc muốn phát triển tháng này, câu nào giống bạn nhất?',
    options: [
      {
        key: 'A',
        title: 'Lưu nhiều ý tưởng nhưng chưa chốt',
        subtitle: 'Chưa chọn hẳn ra 1–2 việc chính để ưu tiên lúc này',
        score: 2,
      },
      {
        key: 'B',
        title: 'Chạy song song từ 3–4 mục tiêu',
        subtitle: 'Việc nào cũng thấy quan trọng nên cố ôm cùng lúc',
        score: 4,
      },
      {
        key: 'C',
        title: 'Còn hơi mơ hồ, chờ hướng đủ rõ',
        subtitle: 'Muốn tìm thấy điểm bắt đầu chắc chắn hơn mới nhích',
        score: 1,
      },
      {
        key: 'D',
        title: 'Gom gọn 2–3 việc và làm đều',
        subtitle: 'Đã sắp được lịch vừa phải cho từng tuần cụ thể',
        score: 3,
      },
    ],
  },
  {
    id: 8,
    axis: 'Y',
    stageTag: 'CÁCH BẠN BẮT TAY VÀO VIỆC',
    prompt: 'Những lần mục tiêu bị chững lại giữa chừng, thường là do khúc nào nhất?',
    options: [
      {
        key: 'A',
        title: 'Khúc bắt đầu vì thấy quá rộng',
        subtitle: 'Khó chọn được một bước đầu tiên đủ nhỏ để nhích',
        score: 1,
      },
      {
        key: 'B',
        title: 'Khúc giữ nhịp khi lịch dày lên',
        subtitle: 'Tuần nào bận việc riêng hoặc học tập là dễ lệch nhịp',
        score: 3,
      },
      {
        key: 'C',
        title: 'Khúc tăng tốc đặt mức hơi cao',
        subtitle: 'Tiêu chuẩn ban đầu lớn nên làm vài hôm đã thấy đuối',
        score: 4,
      },
      {
        key: 'D',
        title: 'Khúc chọn hướng khi thấy cái mới',
        subtitle: 'Làm được vài buổi lại phân vân sang hướng khác hay hơn',
        score: 2,
      },
    ],
  },
  {
    id: 9,
    axis: 'Y',
    stageTag: 'CÁCH BẠN BẮT TAY VÀO VIỆC',
    prompt: 'Nếu tuần tới tập một kỹ năng mới, bạn thường đặt nhịp độ ban đầu ra sao?',
    options: [
      {
        key: 'A',
        title: 'Xếp đều 3–4 buổi ngắn mỗi tuần',
        subtitle: 'Giữ khối lượng vừa sức để dễ duy trì lâu dài',
        score: 3,
      },
      {
        key: 'B',
        title: 'Hôm nào thoải mái thì mở ra làm',
        subtitle: 'Chưa chốt lịch cố định để tránh tự tạo áp lực',
        score: 1,
      },
      {
        key: 'C',
        title: 'Đặt mục tiêu làm rõ ràng mỗi ngày',
        subtitle: 'Muốn giữ khối lượng đủ lớn để sớm thấy tiến bộ',
        score: 4,
      },
      {
        key: 'D',
        title: 'Thử 1–2 buổi ngắn xem hợp không',
        subtitle: 'Kiểm tra độ hợp gu trước rồi mới tính chuyện lên lịch',
        score: 2,
      },
    ],
  },
  {
    id: 10,
    axis: 'Y',
    stageTag: 'CÁCH BẠN BẮT TAY VÀO VIỆC',
    prompt: 'Khi thấy danh sách việc muốn làm cho bản thân khá dài, bạn thường phản ứng sao?',
    options: [
      {
        key: 'A',
        title: 'Cố xếp lịch làm gọn càng nhiều càng tốt',
        subtitle: 'Ôm vào tuần này rồi vừa chạy vừa xoay xở tiếp',
        score: 4,
      },
      {
        key: 'B',
        title: 'Đọc lại nhưng khó chốt nên để đó',
        subtitle: 'Chờ khi nào đầu óc sáng rõ hơn rồi mới quay lại',
        score: 1,
      },
      {
        key: 'C',
        title: 'Chọn 1–2 việc ưu tiên, còn lại gác sau',
        subtitle: 'Giữ sự tập trung cho điều thật sự quan trọng nhất',
        score: 3,
      },
      {
        key: 'D',
        title: 'Thử mỗi thứ một chút xem hợp hơn',
        subtitle: 'Phân vân giữa vài lựa chọn hay nên thử nghiệm song song',
        score: 2,
      },
    ],
  },
];

export const ORIENTATION_SUGGESTIONS: string[] = [
  'Tự chủ tài chính',
  'Học kỹ năng mới',
  'Tìm hướng nghề nghiệp',
  'Bình an & bớt áp lực',
  'Sức khỏe & ngủ đủ giấc',
  'Kỷ luật nhẹ nhàng',
  'Sáng tạo & sở thích riêng',
  'Tự tin hơn',
  'Gắn kết gia đình',
  'Tạo giá trị có ích',
];

export const FL01_QUICK_CHIPS: string[] = [
  'Học kỹ năng',
  'Dự án riêng',
  'Đọc 15 phút',
  'Ngủ sớm & tập nhẹ',
  'Sắp xếp lại tuần',
];

export const REMINDER_PRESETS: string[] = ['19:00', '20:00', '21:00', '21:30'];

export const ARCHETYPES: Record<ArchetypeId, ArchetypeConfig> = {
  A: {
    id: 'A',
    name: 'Đang tìm lối riêng',
    maxSlots: 2,
    defaultDuration: '10–15 phút',
    defaultDurationDisplay: '10–15 phút',
    badgeRatioPreview: '1/2',
    portraitSrc: '/assets/mascot-a-portrait.webp',
    heroWideSrc: '/assets/hero-a-wide.webp',
    heroObjectPosition: '50% 56%',
    ob05bDescription:
      'Bạn đang để mắt nhiều hướng, và thế là ổn. Mình sẽ cùng bạn lọc việc đáng làm và thử bước siêu nhỏ.',
    pp01Subtitle: 'Tối đa 2 việc · Thử bước siêu nhỏ',
    metrics: [
      { value: '2 việc', label: 'Cùng lúc' },
      { value: '72 giờ', label: 'Hạ phân vân' },
      { value: '10–15 phút', label: 'Bước thử nhỏ' },
    ],
  },
  B: {
    id: 'B',
    name: 'Đang phân tán sức',
    maxSlots: 2,
    defaultDuration: '10–15 phút',
    defaultDurationDisplay: '10–15 phút',
    badgeRatioPreview: '2/2',
    portraitSrc: '/assets/mascot-b-portrait.webp',
    heroWideSrc: '/assets/hero-b-wide.webp',
    heroObjectPosition: '50% 34%',
    ob05bDescription:
      'Bạn đang chia sức cho khá nhiều thứ cùng lúc. Mình sẽ giúp bạn chọn việc đáng giữ để còn chỗ thở.',
    pp01Subtitle: 'Tối đa 2 việc · Hạ nhiệt 72 giờ',
    metrics: [
      { value: '2 việc', label: 'Cùng lúc' },
      { value: '72 giờ', label: 'Hạ chênh vênh' },
      { value: '10–15 phút', label: 'Bước dễ thở' },
    ],
  },
  C: {
    id: 'C',
    name: 'Đang ươm bước đầu',
    maxSlots: 3,
    defaultDuration: '10–15 phút',
    defaultDurationDisplay: '10 phút',
    badgeRatioPreview: '1/3',
    portraitSrc: '/assets/mascot-c-portrait.webp',
    heroWideSrc: '/assets/hero-c-wide.webp',
    heroObjectPosition: '50% 42%',
    ob05bDescription:
      'Bạn đã rõ hướng đi, chỉ cần một điểm đặt chân. Mình sẽ chia thật nhỏ để bạn bắt đầu thật nhẹ.',
    pp01Subtitle: 'Tối đa 3 việc · Bắt đầu 10 phút',
    metrics: [
      { value: '3 việc', label: 'Cùng lúc' },
      { value: '72 giờ', label: 'Tạm gác nhẹ' },
      { value: '10 phút', label: 'Khởi động nhẹ' },
    ],
  },
  D: {
    id: 'D',
    name: 'Đang giữ nhịp',
    maxSlots: 3,
    defaultDuration: '20 phút',
    defaultDurationDisplay: '20 phút',
    badgeRatioPreview: '2/3',
    portraitSrc: '/assets/mascot-d-portrait.webp',
    heroWideSrc: '/assets/hero-d-wide.webp',
    heroObjectPosition: '50% 44%',
    ob05bDescription:
      'Bạn đang đi đều và rõ việc cần làm. Mình sẽ giúp bạn giữ nhịp ổn định và chừa chỗ nghỉ vừa đủ.',
    pp01Subtitle: 'Tối đa 3 việc · Giữ nhịp đều đặn',
    metrics: [
      { value: '3 việc', label: 'Cùng lúc' },
      { value: '72 giờ', label: 'Lọc việc mới' },
      { value: '20 phút', label: 'Giữ nhịp bền' },
    ],
  },
};

interface RewardPhaseTemplate {
  title: string;
  promoCode: string;
  unlockedNote: string;
  items: string[];
}

type GoalDomainKey =
  | 'music'
  | 'creator'
  | 'design_ux'
  | 'ai_tech'
  | 'language'
  | 'health'
  | 'finance_career'
  | 'general';

export function normalizeVietnameseMatch(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectGoalDomain(goalTitle: string): GoalDomainKey {
  const norm = normalizeVietnameseMatch(goalTitle);
  if (/(^|\s)(ca si|hat|nhac|thanh nhac|guitar|piano|ukulele|nhac cu|cover|thu am|sang tac nhac)(\s|$)/.test(norm)) {
    return 'music';
  }
  if (/(^|\s)(idol|live|livestream|tiktok|youtube|kenh|content|noi dung|podcast|mc|quay|video|viet lach|viet blog)(\s|$)/.test(norm)) {
    return 'creator';
  }
  if (/(ux|ui|figma|design|thiet ke|portfolio|do hoa|canva|product)/.test(norm)) {
    return 'design_ux';
  }
  if (/(^|\s)(ai|ml)(\s|$)|tri tue nhan tao|chatgpt|gemini|prompt|data|du lieu|python|lap trinh|code|excel|automation/.test(norm)) {
    return 'ai_tech';
  }
  if (/(tieng anh|ngoai ngu|english|ielts|toeic|tieng nhat|tieng han|tieng trung|ngon ngu|giao tiep)/.test(norm)) {
    return 'language';
  }
  if (/(ngu|giac ngu|suc khoe|the duc|chay bo|yoga|thien|eat clean|tap gym|giam can)/.test(norm)) {
    return 'health';
  }
  if (/(tai chinh|chi tieu|tiet kiem|dau tu|kinh doanh|ban hang|cv|phong van|thuyet trinh|nghe nghiep|freelance)/.test(norm)) {
    return 'finance_career';
  }
  return 'general';
}

const SMART_MICROSTEP_FALLBACKS: Record<GoalDomainKey, Record<DurationLabel, string>> = {
  music: {
    '5 phút': 'Chọn 1 bài hát vừa quãng giọng để làm bài tập khởi động',
    '10–15 phút': 'Tập vài câu khởi động thanh nhạc và ngân nhẹ theo đoạn điệp khúc',
    '20 phút': 'Thu âm thử 1 đoạn 30 giây bằng điện thoại để tự nghe lại cao độ',
  },
  creator: {
    '5 phút': 'Ghi 3 chủ đề nói tự nhiên nhất bạn muốn chia sẻ ở buổi đầu',
    '10–15 phút': 'Tập nói thử đoạn mở đầu 30 giây trước camera khi chưa bật live',
    '20 phút': 'Quay nháp 1 đoạn ngắn 1 phút và xem lại góc máy, ánh sáng',
  },
  design_ux: {
    '5 phút': 'Chọn 1 dự án tâm đắc nhất để làm điểm nhấn trang mở đầu',
    '10–15 phút': 'Mở 2 trang Portfolio gọn đẹp để học cách sắp xếp bố cục trang bìa',
    '20 phút': 'Phác thảo nhanh khung trang bìa hoặc 1 màn hình mẫu trong Figma',
  },
  ai_tech: {
    '5 phút': 'Liệt kê 3 đầu việc lặp lại hằng ngày muốn nhờ AI hỗ trợ',
    '10–15 phút': 'Thử viết 1 câu lệnh cụ thể cho tác vụ nhỏ nhất và kiểm tra kết quả',
    '20 phút': 'Tạo 1 bản nháp sản phẩm đầu tay bằng công cụ AI rồi tự chỉnh lại',
  },
  language: {
    '5 phút': 'Chọn 5 cụm từ hay gặp nhất theo chủ đề bạn quan tâm để đọc thành tiếng',
    '10–15 phút': 'Nghe 1 đoạn hội thoại ngắn 3 phút và nhại lại ngữ điệu theo người nói',
    '20 phút': 'Tự nói và thu âm 3 câu giới thiệu chủ đề quen thuộc rồi nghe lại',
  },
  health: {
    '5 phút': 'Chuẩn bị sẵn đồ tập hoặc tắt thông báo màn hình trước giờ nghỉ 30 phút',
    '10–15 phút': 'Thực hiện vài động tác giãn cơ nhẹ hoặc đi bộ thư giãn quanh nhà',
    '20 phút': 'Thử 1 phiên vận động nhẹ hoặc chuẩn bị sẵn 1 bữa ăn lành mạnh đơn giản',
  },
  finance_career: {
    '5 phút': 'Viết ra 1 đầu ra cụ thể nhất cho tuần này kèm con số hoặc mục tiêu rõ',
    '10–15 phút': 'Rà soát lại phần hiện có và chọn đúng 1 điểm cần làm gọn đẹp trước',
    '20 phút': 'Soạn xong 1 bản nháp đầu tiên để thử áp dụng vào tình huống thật',
  },
  general: {
    '5 phút': 'Viết ra 1 việc nhỏ nhất bạn muốn thử làm đầu tiên',
    '10–15 phút': 'Dành 10 phút làm thử nháp đầu tiên, chưa cần chỉn chu',
    '20 phút': 'Thực hành 1 phần nhỏ nhất trong 15–20 phút để cảm nhận nhịp',
  },
};

export function buildSmartMicrostepsFallback(goalTitle: string): Record<DurationLabel, string> {
  const domain = detectGoalDomain(goalTitle);
  return { ...SMART_MICROSTEP_FALLBACKS[domain] };
}

export function cleanGoalPhrase(raw: string, maxLen = 34): string {
  const withoutQuotes = raw.replace(/["“”'‘’]+/g, ' ').replace(/\s+/g, ' ').trim();
  const normHead = normalizeVietnameseMatch(withoutQuotes);
  let stripped = withoutQuotes;
  if (/^(toi|minh|em|ban)\s+(muon|can|dang muon|se)\s+/.test(normHead)) {
    const words = withoutQuotes.split(' ');
    const skipCount = normHead.startsWith('dang muon ') || / dang muon /.test(normHead) ? 3 : 2;
    stripped = words.slice(skipCount).join(' ').trim();
  } else if (/^(muon|can|hay)\s+/.test(normHead)) {
    stripped = withoutQuotes.split(' ').slice(1).join(' ').trim();
  }
  const base = stripped || withoutQuotes || 'mục tiêu mới';
  if (base.length <= maxLen) return base;
  const slice = base.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace >= 12 ? slice.slice(0, lastSpace) : slice).trim();
}

export function sanitizeRewardTitle(
  rawTitle: string | undefined,
  fallbackTitle: string,
  maxLen = 44,
): string {
  let cleaned = (rawTitle || '')
    .replace(/["“”]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.includes('Bộ checklist khởi đầu')) {
    return fallbackTitle;
  }
  if (cleaned.length > maxLen) {
    cleaned = cleaned
      .replace(/\b(tham gia|chuyên nghiệp|trong ngành|dành cho người mới)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (cleaned.length <= maxLen) {
    return cleaned;
  }
  // Prefer cutting before a whole secondary clause (&, +, ,) so meaning remains intact
  for (const sep of [' & ', ' + ', ', ']) {
    const idx = cleaned.indexOf(sep);
    if (idx >= 18 && idx <= maxLen) {
      return cleaned.slice(0, idx).trim();
    }
  }
  return fallbackTitle;
}

export function pickSmartRewardTemplates(
  goalTitle: string,
): [RewardPhaseTemplate, RewardPhaseTemplate, RewardPhaseTemplate] {
  const domain = detectGoalDomain(goalTitle);

  if (domain === 'design_ux') {
    return [
      {
        title: 'Giảm 50K sách UI/UX & 5 mẫu Case Study',
        promoCode: 'JOMO-UX50K',
        unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
        items: [
          'Mã giảm 50.000đ cho các đầu sách nền tảng tư duy thiết kế UI/UX.',
          'Tặng kèm 5 mẫu bố cục trang bìa & Case Study chuẩn trên Figma.',
          'Gợi ý cấu trúc trình bày mạch lạc giúp nổi bật giá trị sản phẩm.',
        ],
      },
      {
        title: 'Gói Figma Pro 1 tháng & vé workshop UX',
        promoCode: 'JOMO-FIGMA',
        unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
        items: [
          'Dùng thử 1 tháng bộ tính năng Component & thư viện Design System.',
          '01 vé workshop thực hành kể chuyện dự án trong Portfolio cá nhân.',
          'Bộ mẫu tiêu chí tự rà soát giao diện thân thiện trên màn hình di động.',
        ],
      },
      {
        title: 'Suất Review Portfolio 1-1 cùng Mentor',
        promoCode: 'JOMO-UXRV1',
        unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
        items: [
          '01 phiên góp ý trực tiếp 1-1 cho Portfolio hoàn chỉnh của bạn.',
          'Voucher giảm 40% khóa Product Design thực chiến theo lộ trình.',
          'Checklist chuẩn hóa hồ sơ ứng tuyển gọn gàng, không áp lực.',
        ],
      },
    ];
  }

  if (domain === 'ai_tech') {
    return [
      {
        title: 'Voucher 30% khóa AI cơ bản & Ebook mẫu',
        promoCode: 'JOMO-AI30',
        unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
        items: [
          'Giảm 30% học phí khóa nhập môn AI & viết câu lệnh cho người mới.',
          'Tặng kèm Ebook 20 mẫu ứng dụng thực tế dễ thử trong 15 phút.',
          'Hướng dẫn từng bước nhỏ giúp làm quen công cụ nhẹ nhàng.',
        ],
      },
      {
        title: 'Gói công cụ AI Pro 1 tháng & workshop',
        promoCode: 'JOMO-AIPRO',
        unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
        items: [
          'Trải nghiệm 30 ngày gói công cụ AI hỗ trợ tổng hợp và tạo mẫu thử.',
          '01 vé workshop thực hành xây dựng sản phẩm mẫu theo nhóm nhỏ.',
          'Bộ tiêu chí kiểm chứng độ chính xác trước khi đưa vào dùng thật.',
        ],
      },
      {
        title: 'Suất cố vấn 1-1 & Voucher 50% khóa sâu',
        promoCode: 'JOMO-AIMNT',
        unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
        items: [
          '01 buổi cố vấn 1-1 rà soát quy trình áp dụng AI vào công việc riêng.',
          'Voucher giảm 50% lộ trình nâng cao theo chuyên ngành bạn chọn.',
          'Thư viện tài nguyên chọn lọc để duy trì nhịp tự học đều đặn.',
        ],
      },
    ];
  }

  if (domain === 'language') {
    return [
      {
        title: 'Giảm 30% app luyện nói & sổ từ vựng',
        promoCode: 'JOMO-LANG30',
        unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
        items: [
          'Voucher 30% gói app luyện phản xạ giao tiếp 10 phút mỗi ngày.',
          'Tặng bộ sổ tay 200 mẫu câu thông dụng theo tình huống thực tế.',
          'Gợi ý cách ôn nhẹ theo ngữ cảnh thay vì học thuộc lòng dồn dập.',
        ],
      },
      {
        title: 'Vé CLB giao tiếp 1 tháng & bộ audio',
        promoCode: 'JOMO-SPEAK',
        unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
        items: [
          'Tham gia 1 tháng câu lạc bộ nói tiếng anh nhóm nhỏ không áp lực.',
          'Bộ audio luyện nghe chủ động theo chủ đề nghề nghiệp và đời sống.',
          'Thang tự đánh giá phát âm và độ tự tin qua từng tuần.',
        ],
      },
      {
        title: 'Suất kiểm tra 1-1 & học bổng khóa sâu',
        promoCode: 'JOMO-LNG50',
        unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
        items: [
          '01 buổi đánh giá năng lực 1-1 và góp ý điểm cần ưu tiên.',
          'Ưu đãi 40% khóa giao tiếp chuyên sâu hoặc luyện thi theo mục tiêu.',
          'Lộ trình duy trì phản xạ ngôn ngữ nhẹ nhàng 2 buổi mỗi tuần.',
        ],
      },
    ];
  }

  if (domain === 'health') {
    return [
      {
        title: 'Voucher 30% gói tập nhẹ & sổ nhịp ngủ',
        promoCode: 'JOMO-WELL30',
        unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
        items: [
          'Giảm 30% gói tập yoga/giãn cơ trực tuyến 15 phút buổi tối.',
          'Tặng bộ mẫu theo dõi giấc ngủ & thói quen thư giãn không ép buộc.',
          'Gợi ý điều chỉnh nhịp sinh hoạt từng bước nhỏ dễ duy trì.',
        ],
      },
      {
        title: 'Vé workshop dinh dưỡng & 1 tháng app',
        promoCode: 'JOMO-CARE1M',
        unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
        items: [
          '01 vé workshop chia sẻ thực đơn lành mạnh tối giản cho người bận.',
          'Dùng thử 1 tháng ứng dụng hướng dẫn hít thở & vận động nhẹ.',
          'Gợi ý thực đơn mẫu linh hoạt thay đổi theo lịch tuần của bạn.',
        ],
      },
      {
        title: 'Phiên tư vấn nhịp sống 1-1 cùng Coach',
        promoCode: 'JOMO-COACH1',
        unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
        items: [
          '01 phiên trao đổi 1-1 tối ưu nhịp nghỉ ngơi và vận động cá nhân.',
          'Voucher 40% bộ sách chăm sóc sức khỏe tinh thần & thể chất.',
          'Bản kế hoạch duy trì thói quen bền vững không chạy theo thành tích.',
        ],
      },
    ];
  }

  if (domain === 'music' || domain === 'creator') {
    return [
      {
        title: 'Voucher 25% phụ kiện quay & sách nói',
        promoCode: 'JOMO-CRE25',
        unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
        items: [
          'Giảm 25% phụ kiện hỗ trợ quay dựng cơ bản (đèn, micro cài áo).',
          'Tặng kèm Ebook nghệ thuật dẫn dắt câu chuyện và tương tác tự nhiên.',
          'Khung kịch bản mở đầu 30 giây giúp bạn bớt ngại ống kính lúc mới bắt đầu.',
        ],
      },
      {
        title: 'Gói dựng video Pro 1 tháng & workshop',
        promoCode: 'JOMO-EDIT1M',
        unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
        items: [
          'Dùng thử 1 tháng phần mềm dựng video & lọc âm thanh gọn nhẹ.',
          '01 vé workshop thực hành lên ý tưởng nội dung giữ chất riêng.',
          'Bộ mẫu ghi chú chủ đề theo tuần tránh cạn ý tưởng hay kiệt sức.',
        ],
      },
      {
        title: 'Suất cố vấn 1-1 định hình phong cách',
        promoCode: 'JOMO-MENTOR',
        unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
        items: [
          '01 buổi góp ý kênh và định hướng phong cách cá nhân cùng Mentor.',
          'Voucher 50% khóa làm chủ giọng nói và trình bày trước máy quay.',
          'Nguyên tắc duy trì lịch ra nội dung vừa sức, không chạy đua view.',
        ],
      },
    ];
  }

  if (domain === 'finance_career') {
    return [
      {
        title: 'Giảm 50K sách tài chính & mẫu quản lý',
        promoCode: 'JOMO-FIN50K',
        unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
        items: [
          'Mã giảm 50.000đ cho nhóm sách kỹ năng nghề nghiệp & quản lý cá nhân.',
          'Tặng bộ mẫu bảng theo dõi chi tiêu và mục tiêu nghề nghiệp tối giản.',
          'Gợi ý quy trình rà soát 10 phút cuối tuần không gây áp lực con số.',
        ],
      },
      {
        title: 'Vé workshop nghề nghiệp & bộ mẫu CV',
        promoCode: 'JOMO-CAREER',
        unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
        items: [
          '01 vé tham gia buổi chia sẻ kỹ năng trình bày và thương lượng công việc.',
          'Bộ mẫu hồ sơ năng lực & thư chào việc chuẩn dễ tùy biến.',
          'Checklist tự kiểm điểm mạnh cá nhân trước mỗi cơ hội mới.',
        ],
      },
      {
        title: 'Suất cố vấn lộ trình 1-1 cùng Mentor',
        promoCode: 'JOMO-PRO11',
        unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
        items: [
          '01 buổi hỏi đáp 1-1 về định hướng công việc và tài chính cá nhân.',
          'Voucher 45% khóa kỹ năng chuyên sâu trong lĩnh vực bạn quan tâm.',
          'Khung đánh giá tiến độ theo quý giúp giữ sự chủ động lâu dài.',
        ],
      },
    ];
  }

  return [
    {
      title: 'Giảm 50K sách kỹ năng & gói học thử',
      promoCode: 'JOMO-BOOK50',
      unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
      items: [
        'Mã giảm 50.000đ cho các đầu sách nền tảng đúng chủ đề bạn đang theo.',
        'Tặng 7 ngày học thử khóa cơ bản giúp khởi động đều từng bước nhỏ.',
        'Bộ gợi ý ghi chú ngắn 10 phút giúp giữ mạch mà không bị quá tải.',
      ],
    },
    {
      title: 'Vé workshop thực hành & tài liệu sâu',
      promoCode: 'JOMO-WS30',
      unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
      items: [
        '01 vé tham gia workshop thực hành cùng cộng đồng cùng nhịp độ.',
        'Bộ tài liệu tổng hợp mẫu thực hành giúp rút ngắn thời gian mò mẫm.',
        'Checklist tự rà soát chất lượng đầu ra sau mỗi chặng nhỏ.',
      ],
    },
    {
      title: 'Suất cố vấn 1-1 & Voucher 50% khóa học',
      promoCode: 'JOMO-VIP50',
      unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
      items: [
        '01 phiên trao đổi 1-1 cùng Mentor để gỡ vướng trước khi áp dụng thật.',
        'Voucher giảm 50% khóa nâng cao phù hợp với chặng tiếp theo.',
        'Khung giữ nhịp ổn định sau khi khép lại mục tiêu hiện tại.',
      ],
    },
  ];
}

export function buildFallbackPhases(params: {
  goalTitle: string;
  firstStepTitle?: string;
  durationLabel?: DurationLabel;
  scheduleLabel?: string;
  baseTs?: number;
  labelMode?: 'ai' | 'fallback';
}): GoalPhase[] {
  const goalLabel = params.goalTitle.trim() || 'Mục tiêu mới';
  const short = cleanGoalPhrase(goalLabel, 34);
  const ts = params.baseTs || Date.now();
  const dur = params.durationLabel || '10–15 phút';
  const rewardSource: 'ai' | 'fallback' = params.labelMode === 'ai' ? 'ai' : 'fallback';
  const labelSuffix = rewardSource === 'ai' ? 'AI ĐỀ XUẤT' : 'GỢI Ý';
  const [tpl1, tpl2, tpl3] = pickSmartRewardTemplates(goalLabel);

  const smartSteps = buildSmartMicrostepsFallback(goalLabel);

  const step1: MicroStep = {
    id: `step-${ts}-1-1`,
    title: params.firstStepTitle?.trim() || smartSteps['5 phút'],
    durationLabel: dur,
    scheduleLabel: params.scheduleLabel?.trim() || 'Hôm nay',
    done: false,
  };

  return [
    {
      id: `phase-${ts}-1`,
      index: 1,
      title: 'Làm quen & thử nghiệm bước đầu',
      status: 'active',
      unlockedReward: false,
      steps: [
        step1,
        {
          id: `step-${ts}-1-2`,
          title: smartSteps['5 phút'],
          durationLabel: '5 phút',
          scheduleLabel: 'Tuần này',
          done: false,
        },
        {
          id: `step-${ts}-1-3`,
          title: smartSteps['10–15 phút'],
          durationLabel: '10–15 phút',
          scheduleLabel: 'Tuần này',
          done: false,
        },
        {
          id: `step-${ts}-1-4`,
          title: smartSteps['20 phút'],
          durationLabel: '20 phút',
          scheduleLabel: 'Cuối tuần',
          done: false,
        },
      ],
      reward: {
        label: `PHẦN THƯỞNG ĐỢT 1 · ${labelSuffix}`,
        title: tpl1.title,
        promoCode: tpl1.promoCode,
        source: rewardSource,
        unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt 1',
        unlockedNote: tpl1.unlockedNote,
        items: tpl1.items,
      },
    },
    {
      id: `phase-${ts}-2`,
      index: 2,
      title: 'Tạo 1 sản phẩm mẫu đầu tiên',
      status: 'locked',
      unlockedReward: false,
      steps: [
        {
          id: `step-${ts}-2-1`,
          title: `Chọn 1 đầu bài cụ thể để làm mẫu cho ${short}`,
          durationLabel: '10–15 phút',
          scheduleLabel: 'Đợt 2',
          done: false,
        },
        {
          id: `step-${ts}-2-2`,
          title: `Thực hành từng phần nhỏ để ghép thành mẫu ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Đợt 2',
          done: false,
        },
        {
          id: `step-${ts}-2-3`,
          title: 'Tự rà soát lại điểm chưa mượt và sửa nhẹ 1 vòng',
          durationLabel: '10–15 phút',
          scheduleLabel: 'Đợt 2',
          done: false,
        },
        {
          id: `step-${ts}-2-4`,
          title: `Xuất hoàn chỉnh 1 mẫu thử đầu tiên của ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Đợt 2',
          done: false,
        },
      ],
      reward: {
        label: `PHẦN THƯỞNG ĐỢT 2 · ${labelSuffix}`,
        title: tpl2.title,
        promoCode: tpl2.promoCode,
        source: rewardSource,
        unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt 2',
        unlockedNote: tpl2.unlockedNote,
        items: tpl2.items,
      },
    },
    {
      id: `phase-${ts}-3`,
      index: 3,
      title: 'Đóng gói & áp dụng thực tế',
      status: 'locked',
      unlockedReward: false,
      steps: [
        {
          id: `step-${ts}-3-1`,
          title: `Tổng hợp lại kết quả và tài liệu từ ${short}`,
          durationLabel: '10–15 phút',
          scheduleLabel: 'Đợt 3',
          done: false,
        },
        {
          id: `step-${ts}-3-2`,
          title: `Tinh chỉnh cho gọn đẹp để sẵn sàng dùng thật ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Đợt 3',
          done: false,
        },
        {
          id: `step-${ts}-3-3`,
          title: `Thử áp dụng vào 1 tình huống thật đầu tiên với ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Đợt 3',
          done: false,
        },
        {
          id: `step-${ts}-3-4`,
          title: 'Rút ra bài học gọn và khép chặng nhẹ nhàng',
          durationLabel: '10–15 phút',
          scheduleLabel: 'Đợt 3',
          done: false,
        },
      ],
      reward: {
        label: `PHẦN THƯỞNG ĐỢT 3 · ${labelSuffix}`,
        title: tpl3.title,
        promoCode: tpl3.promoCode,
        source: rewardSource,
        unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt 3',
        unlockedNote: tpl3.unlockedNote,
        items: tpl3.items,
      },
    },
  ];
}

function isLegacyFallbackStepTitle(title: string): boolean {
  return (
    title.includes('Xem nhanh 1 tài liệu') ||
    title.includes('Ghi 3 gạch đầu dòng cụ thể về') ||
    title.includes('Thực hành thử 1 phần nhỏ đầu tiên của') ||
    title.includes('Ghi 3 điểm quan trọng cần nắm với') ||
    title.includes('Xem 1 ví dụ thực tế hay nhất về')
  );
}

function migrateLegacyPhase(
  goalTitle: string,
  phase: GoalPhase,
  roadmapStatus?: GoalItem['roadmapStatus'],
): GoalPhase {
  const smartSteps = buildSmartMicrostepsFallback(goalTitle);
  const migratedSteps = phase.steps.map((s) =>
    isLegacyFallbackStepTitle(s.title)
      ? { ...s, title: smartSteps[s.durationLabel] || smartSteps['10–15 phút'] }
      : s,
  );

  const r = phase.reward;
  const hasLegacyChecklist =
    !r ||
    !r.title ||
    r.title.includes('Bộ checklist khởi đầu') ||
    r.title.includes('Tiêu chí tự kiểm & mẫu nâng cấp') ||
    r.title.includes('Bộ khung duy trì nhịp ổn định');

  const isLegacyUnmigrated =
    hasLegacyChecklist ||
    !r.promoCode ||
    (r.label && r.label.includes('HÀNH TRANG MỞ KHÓA'));

  if (!isLegacyUnmigrated) {
    return migratedSteps === phase.steps ? phase : { ...phase, steps: migratedSteps };
  }

  const tpl = pickSmartRewardTemplates(goalTitle)[phase.index - 1] || pickSmartRewardTemplates(goalTitle)[0];
  const inferredSource: 'ai' | 'fallback' =
    r?.source || (roadmapStatus === 'ready' && !hasLegacyChecklist ? 'ai' : 'fallback');
  const suffix = inferredSource === 'ai' ? 'AI ĐỀ XUẤT' : 'GỢI Ý';

  return {
    ...phase,
    steps: migratedSteps,
    reward: {
      label: `PHẦN THƯỞNG ĐỢT ${phase.index} · ${suffix}`,
      title: hasLegacyChecklist ? tpl.title : sanitizeRewardTitle(r.title, tpl.title),
      promoCode: r?.promoCode || tpl.promoCode,
      source: inferredSource,
      unlockCondition: r?.unlockCondition || `Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt ${phase.index}`,
      unlockedNote: r?.unlockedNote || tpl.unlockedNote,
      items: hasLegacyChecklist || !r?.items?.length ? tpl.items : r.items,
    },
  };
}

export function ensureGoalPhases(goal: GoalItem): GoalItem {
  if (Array.isArray(goal.phases) && goal.phases.length === 3) {
    const needsMigrate = goal.phases.some(
      (p) =>
        !p.reward?.promoCode ||
        p.reward?.title?.includes('Bộ checklist khởi đầu') ||
        p.reward?.label?.includes('HÀNH TRANG MỞ KHÓA') ||
        p.steps.some((s) => isLegacyFallbackStepTitle(s.title)),
    );
    if (!needsMigrate) return goal;
    return {
      ...goal,
      phases: goal.phases.map((p) => migrateLegacyPhase(goal.title, p, goal.roadmapStatus)),
    };
  }
  const legacySteps = Array.isArray(goal.steps) ? goal.steps : [];
  const fb = buildFallbackPhases({
    goalTitle: goal.title,
    firstStepTitle: legacySteps[0]?.title,
    durationLabel: legacySteps[0]?.durationLabel,
    scheduleLabel: legacySteps[0]?.scheduleLabel,
    baseTs: goal.createdAt || Date.now(),
    labelMode: goal.roadmapStatus === 'ready' ? 'ai' : 'fallback',
  });
  if (legacySteps.length > 0) {
    fb[0].steps = legacySteps.map((s) => ({ ...s }));
  }
  return {
    ...goal,
    phases: fb,
    steps: undefined,
  };
}

export function getActivePhase(goal: GoalItem): GoalPhase {
  const safe = ensureGoalPhases(goal);
  return (
    safe.phases.find((p) => p.status === 'active') ||
    safe.phases.find((p) => p.status !== 'completed') ||
    safe.phases[safe.phases.length - 1]
  );
}

export function getActivePhaseSteps(goal: GoalItem): MicroStep[] {
  return getActivePhase(goal).steps;
}

export function getAllGoalSteps(goal: GoalItem): MicroStep[] {
  const safe = ensureGoalPhases(goal);
  return safe.phases.flatMap((p) => p.steps);
}

export function createMinhAnhDemoState(now: number = Date.now()): AppState {
  const hour = 3600 * 1000;
  return {
    profile: {
      name: 'Minh Anh',
      archetype: 'B',
      scores: { sx: 10, sy: 15 },
      orientations: ['Bình an & bớt áp lực', 'Tự chủ tài chính', 'Học kỹ năng mới'],
      reminderTime: '21:30',
      reminderEnabled: true,
      onboardingCompleted: true,
    },
    goals: [
      {
        id: 'goal-ai-freelance',
        title: 'Ứng dụng AI vào quy trình làm freelance',
        orientationTag: 'Học kỹ năng mới',
        status: 'active',
        createdAt: now - 48 * hour,
        filterSnapshot: { s1: 2, s2: 3 },
        roadmapStatus: 'ready',
        phases: [
          {
            id: 'phase-ai-1',
            index: 1,
            title: 'Làm quen & thử nghiệm công cụ',
            status: 'active',
            unlockedReward: false,
            steps: [
              {
                id: 'step-ai-1',
                title: 'Liệt kê 3 đầu việc lặp lại nhiều nhất khi làm freelance',
                durationLabel: '5 phút',
                scheduleLabel: 'Đã xong',
                done: true,
                completedAt: now - 36 * hour,
              },
              {
                id: 'step-ai-2',
                title: 'Chọn 1 công cụ AI phù hợp để thử trợ giúp viết nháp',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đã xong',
                done: true,
                completedAt: now - 24 * hour,
              },
              {
                id: 'step-ai-3',
                title: 'Đọc 1 bài tổng quan về AI trong ngành',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đã xong',
                done: true,
                completedAt: now - 16 * hour,
              },
              {
                id: 'step-ai-4',
                title: 'Tạo 1 bản nháp hoàn chỉnh đầu tiên bằng AI',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Trưa nay',
                done: false,
              },
            ],
            reward: {
              label: 'PHẦN THƯỞNG ĐỢT 1 · AI ĐỀ XUẤT',
              title: 'Voucher 30% khóa AI cơ bản & Ebook mẫu',
              promoCode: 'JOMO-AI30',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt 1',
              unlockedNote: 'Đã lưu ưu đãi Đợt 1 vào Hành trang của bạn.',
              items: [
                'Giảm 30% khóa học nhập môn AI ứng dụng cho người mới bắt đầu.',
                'Tặng Ebook 15 mẫu câu lệnh viết proposal & tóm tắt brief khách hàng.',
                'Hướng dẫn thực hành từng bước 15 phút giúp bạn làm quen nhẹ nhàng.',
              ],
            },
          },
          {
            id: 'phase-ai-2',
            index: 2,
            title: 'Tạo 1 sản phẩm mẫu đầu tiên',
            status: 'locked',
            unlockedReward: false,
            steps: [
              {
                id: 'step-ai-2-1',
                title: 'Chọn 1 đề tài khách hàng giả định gần nhất với thế mạnh',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đợt 2',
                done: false,
              },
              {
                id: 'step-ai-2-2',
                title: 'Dùng AI tạo 2 phương án cấu trúc và tự chọn lại điểm hay nhất',
                durationLabel: '20 phút',
                scheduleLabel: 'Đợt 2',
                done: false,
              },
              {
                id: 'step-ai-2-3',
                title: 'Chỉnh sửa bằng giọng văn cá nhân cho tự nhiên và sắc nét',
                durationLabel: '20 phút',
                scheduleLabel: 'Đợt 2',
                done: false,
              },
              {
                id: 'step-ai-2-4',
                title: 'Xuất thành 1 case study mẫu hoàn chỉnh',
                durationLabel: '20 phút',
                scheduleLabel: 'Đợt 2',
                done: false,
              },
            ],
            reward: {
              label: 'PHẦN THƯỞNG ĐỢT 2 · AI ĐỀ XUẤT',
              title: 'Gói công cụ AI Pro 1 tháng & workshop',
              promoCode: 'JOMO-AIPRO',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt 2',
              unlockedNote: 'Đã lưu ưu đãi Đợt 2 vào Hành trang của bạn.',
              items: [
                'Dùng thử 30 ngày gói AI Pro hỗ trợ dựng bản nháp và trình bày case study.',
                '01 vé tham gia workshop thực hành quy trình AI dành cho freelancer.',
                'Bộ 5 mẫu trình bày sản phẩm Trước – Sau thuyết phục khách hàng.',
              ],
            },
          },
          {
            id: 'phase-ai-3',
            index: 3,
            title: 'Đóng gói hồ sơ & nhận dự án thử',
            status: 'locked',
            unlockedReward: false,
            steps: [
              {
                id: 'step-ai-3-1',
                title: 'Đưa case study mẫu vào hồ sơ cá nhân / CV freelance',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đợt 3',
                done: false,
              },
              {
                id: 'step-ai-3-2',
                title: 'Soạn 1 mẫu thư chào việc (pitch) ngắn gọn đúng trọng tâm',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đợt 3',
                done: false,
              },
              {
                id: 'step-ai-3-3',
                title: 'Gửi thử tới 1–2 đầu mối phù hợp không áp lực chốt ngay',
                durationLabel: '20 phút',
                scheduleLabel: 'Đợt 3',
                done: false,
              },
              {
                id: 'step-ai-3-4',
                title: 'Ghi chú lại phản hồi đầu tiên để hoàn thiện quy trình riêng',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đợt 3',
                done: false,
              },
            ],
            reward: {
              label: 'PHẦN THƯỞNG ĐỢT 3 · AI ĐỀ XUẤT',
              title: 'Suất cố vấn 1-1 & Voucher 50% khóa sâu',
              promoCode: 'JOMO-AIMNT',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Đợt 3',
              unlockedNote: 'Đã lưu đặc quyền Đợt 3 làm hành trang chặng tới.',
              items: [
                '01 phiên góp ý hồ sơ freelance và báo giá 1-1 cùng Mentor.',
                'Voucher 50% khóa nâng cao tự động hóa công việc cho freelancer.',
                'Bộ khung thỏa thuận phạm vi công việc 4 dòng giữ nhịp lành mạnh.',
              ],
            },
          },
        ],
      },
      {
        id: 'goal-portfolio',
        title: 'Hoàn thiện Portfolio UX',
        orientationTag: 'Tự chủ tài chính',
        status: 'active',
        createdAt: now - 36 * hour,
        filterSnapshot: { s1: 2, s2: 2 },
        roadmapStatus: 'ready',
        phases: (() => {
          const base = buildFallbackPhases({
            goalTitle: 'Hoàn thiện Portfolio UX',
            firstStepTitle: 'Chọn 1 dự án nổi bật nhất để sắp lại bố cục trang bìa',
            durationLabel: '10–15 phút',
            scheduleLabel: 'Hôm nay',
            baseTs: now - 36 * hour,
            labelMode: 'ai',
          });
          base[0].steps = [
            base[0].steps[0],
            {
              id: `step-${now - 36 * hour}-1-2`,
              title: 'Viết lại tóm tắt vấn đề & giải pháp trong 4 dòng rõ ràng',
              durationLabel: '10–15 phút',
              scheduleLabel: 'Tuần này',
              done: false,
            },
            {
              id: `step-${now - 36 * hour}-1-3`,
              title: 'Xuất 2 ảnh giao diện trước – sau sắc nét cho Case Study',
              durationLabel: '10–15 phút',
              scheduleLabel: 'Tuần này',
              done: false,
            },
            {
              id: `step-${now - 36 * hour}-1-4`,
              title: 'Gửi thử trang bìa cho 1 người bạn xem nhanh và góp ý 1 điểm',
              durationLabel: '20 phút',
              scheduleLabel: 'Cuối tuần',
              done: false,
            },
          ];
          return base;
        })(),
      },
      {
        id: 'goal-vault-data',
        title: 'Học chứng chỉ phân tích dữ liệu Data',
        orientationTag: 'Học kỹ năng mới',
        status: 'vaulted_72h',
        createdAt: now - 76 * hour,
        vaultedAt: now - 76 * hour,
        unlockAt: now - 4 * hour,
        filterSnapshot: { s1: 4, s2: 4 },
        roadmapStatus: 'idle',
        phases: buildFallbackPhases({
          goalTitle: 'Học chứng chỉ phân tích dữ liệu Data',
          baseTs: now - 76 * hour,
          labelMode: 'fallback',
        }),
      },
      {
        id: 'goal-vault-pitch',
        title: 'Đăng ký khóa học thuyết trình cấp tốc',
        orientationTag: 'Bình an & bớt áp lực',
        status: 'vaulted_72h',
        createdAt: now - 24 * hour,
        vaultedAt: now - 24 * hour,
        unlockAt: now + 48 * hour,
        filterSnapshot: { s1: 5, s2: 4 },
        roadmapStatus: 'idle',
        phases: buildFallbackPhases({
          goalTitle: 'Đăng ký khóa học thuyết trình cấp tốc',
          baseTs: now - 24 * hour,
          labelMode: 'fallback',
        }),
      },
    ],
    restDays: [
      { dateISO: '2026-11-22', createdAt: now - 6 * 24 * hour },
      { dateISO: '2026-11-25', createdAt: now - 3 * 24 * hour },
    ],
    cooledFomoCount: 4,
    demoTimeOffsetMs: 0,
  };
}
