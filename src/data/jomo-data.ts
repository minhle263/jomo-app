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

export type RewardCategory = 'Bộ khung thực hành' | 'Gỡ vướng & Nâng chất' | 'Hướng mở rộng';

export interface GoalPhaseReward {
  label: string;
  category?: RewardCategory;
  title: string;
  benefit?: string;
  nextDirection?: string;
  /** @deprecated Removed commercial codes; kept optional for legacy migration */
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

export interface OrientationQuickChip {
  label: string;
  matchedOrientation: string;
}

export const ORIENTATION_CHIPS_DICT: Record<string, string[]> = {
  'Tự chủ tài chính': ['Ghi sổ chi tiêu 7 ngày', 'Lập quỹ dự phòng nhỏ', 'Tìm thêm nguồn thu phụ'],
  'Học kỹ năng mới': ['Luyện tiếng Anh giao tiếp', 'Học thiết kế cơ bản', 'Đọc 15 phút sách chuyên môn'],
  'Tìm hướng nghề nghiệp': ['Hoàn thiện Portfolio cá nhân', 'Cập nhật lại CV gọn gàng', 'Trò chuyện với người trong nghề'],
  'Bình an & bớt áp lực': ['Sắp xếp lại tuần', 'Viết nhật ký xả tâm trí', 'Tắt thông báo trước khi ngủ'],
  'Sức khỏe & ngủ đủ giấc': ['Ngủ sớm & tập nhẹ', 'Đi bộ 15 phút buổi chiều', 'Giãn cơ 10 phút cuối ngày'],
  'Kỷ luật nhẹ nhàng': ['Giữ 1 thói quen 10 phút', 'Sắp xếp lại bàn làm việc', 'Chốt 1 việc ưu tiên sáng nay'],
  'Sáng tạo & sở thích riêng': ['Dự án riêng cuối tuần', 'Viết 1 bài chia sẻ ngắn', 'Tập đàn hoặc vẽ 15 phút'],
  'Tự tin hơn': ['Tập trình bày ý tưởng 2 phút', 'Chia sẻ góc nhìn trong nhóm', 'Thu âm luyện giọng nói rõ hơn'],
  'Gắn kết gia đình': ['Gọi điện hỏi thăm gia đình', 'Chuẩn bị một bữa cơm cùng nhà', 'Dành 30 phút cuối tuần bên nhau'],
  'Tạo giá trị có ích': ['Chia sẻ tài liệu cho bạn mới', 'Góp ý chân thành cho đồng đội', 'Làm 1 món quà nhỏ tặng bạn bè'],
};

export const FL01_QUICK_CHIPS: string[] = [
  'Luyện tiếng Anh giao tiếp',
  'Dự án riêng cuối tuần',
  'Đọc 15 phút sách chuyên môn',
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
    heroObjectPosition: '50% 42%',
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
    heroObjectPosition: '50% 24%',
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
    heroObjectPosition: '50% 32%',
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
    heroObjectPosition: '50% 34%',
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
  category: RewardCategory;
  title: string;
  benefit: string;
  items: string[];
  nextDirection: string;
  unlockedNote: string;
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

export function cleanPhaseTitle(raw: string | undefined, fallback = ''): string {
  let cleaned = (raw || '').replace(/["“”]+/g, '').replace(/\s+/g, ' ').trim();
  const prefixRe = /^(?:chặng|đợt|giai\s*đoạn|bước|phần)\s*\d+\s*[:.\-–—·]?\s*/i;
  while (prefixRe.test(cleaned)) {
    cleaned = cleaned.replace(prefixRe, '').trim();
  }
  return cleaned || fallback;
}

export function stripBannedCopy(raw: string): string {
  return raw
    .replace(/\bĐợt\b/g, 'Chặng')
    .replace(/\bđợt\b/g, 'chặng')
    .replace(/\bbuông nhẹ\b/gi, 'bỏ qua')
    .replace(/\bAI\b/g, 'hệ thống')
    .replace(/\s+/g, ' ')
    .trim();
}

const ORIENTATION_CHIP_NORM_MAP: Record<string, string[]> = Object.fromEntries(
  Object.entries(ORIENTATION_CHIPS_DICT).map(([k, v]) => [normalizeVietnameseMatch(k), v]),
);

const ORIENTATION_KEYWORDS: Record<string, string[]> = {
  'tu chu tai chinh': [
    'tai chinh', 'tiet kiem', 'chi tieu', 'ngan sach', 'quy du phong', 'dau tu', 'thu nhap',
    'kiem tien', 'so chi tieu', 'tang thu', 'giam no', 'tien bac', 'freelance', 'tai khoan',
  ],
  'hoc ky nang moi': [
    'hoc', 'ky nang', 'tieng anh', 'ngoai ngu', 'ielts', 'toeic', 'tieng nhat', 'tieng han',
    'tieng trung', 'excel', 'code', 'lap trinh', 'python', 'data', 'du lieu', 'figma',
    'thiet ke', 'doc sach', 'chuyen mon', 'viet lach', 'thuyet trinh', 'chung chi', 'khoa hoc',
  ],
  'tim huong nghe nghiep': [
    'nghe nghiep', 'portfolio', 'cv', 'ung tuyen', 'phong van', 'chuyen nganh', 'doi nghe',
    'viec lam', 'mentor', 'dinh huong', 'case study', 'cong viec', 'thu viec',
  ],
  'binh an & bot ap luc': [
    'binh an', 'ap luc', 'stress', 'lo au', 'thien', 'nhat ky', 'xa stress', 'nghi ngoi',
    'giam tai', 'can bang', 'tinh tam', 'tat thong bao', 'sap xep lai tuan', 'fomo', 'thu gian',
  ],
  'suc khoe & ngu du giac': [
    'suc khoe', 'ngu', 'giac ngu', 'ngu som', 'the duc', 'chay bo', 'di bo', 'yoga', 'tap gym',
    'gian co', 'eat clean', 'an uong', 'uong nuoc', 'tap luyen', 'the thao', 'giam can',
  ],
  'ky luat nhe nhang': [
    'ky luat', 'thoi quen', 'deu dan', 'moi ngay', 'don ban', 'gon gang', 'ke hoach',
    'sap xep', 'check list', 'gio giac', 'nhat quan', 'giu nhip', 'duy tri',
  ],
  'sang tao & so thich rieng': [
    'sang tao', 'so thich', 'du an rieng', 've', 'hat', 'nhac', 'guitar', 'piano', 'ukulele',
    'nhiep anh', 'chup anh', 'viet blog', 'lam podcast', 'quay video', 'thu cong', 'decor',
  ],
  'tu tin hon': [
    'tu tin', 'trinh bay', 'noi truoc dam dong', 'phat am', 'giao tiep', 'thu am',
    'chia se quan diem', 'thuyet trinh', 'dam noi', 'gioi thieu ban than',
  ],
  'gan ket gia dinh': [
    'gia dinh', 'bo me', 'cha me', 'con cai', 'vo chong', 'nguoi than', 'goi dien ve nha',
    'bua com', 'cuoi tuan ben nha', 'ong ba', 'anh chi em',
  ],
  'tao gia tri co ich': [
    'gia tri', 'co ich', 'cong dong', 'thien nguyen', 'chia se tai lieu', 'giup do',
    'dong gop', 'huong dan nguoi moi', 'tang qua', 'lan toa',
  ],
};

const STOP_WORDS_MATCH = new Set([
  'va', 'cua', 'cho', 'nhung', 'cac', 'voi', 'trong', 'theo', 'cung', 'hon', 'moi', 'nhe',
  'tao', 'lam', 'nguoi', 'tu', 'ban', 'minh', 'toi', 'muon', 'can', 'dang', 'se', 'mot',
]);

export function pickOrientationQuickChips(
  orientations: readonly string[],
  customCache?: Record<string, string[]>,
): OrientationQuickChip[] {
  const validOrientations = orientations.map((o) => o.trim()).filter(Boolean);
  if (validOrientations.length === 0) {
    return FL01_QUICK_CHIPS.map((label) => ({ label, matchedOrientation: 'Học kỹ năng mới' }));
  }

  const getPool = (ori: string): string[] => {
    const norm = normalizeVietnameseMatch(ori);
    const dictHits = ORIENTATION_CHIP_NORM_MAP[norm];
    if (dictHits?.length) return dictHits;
    const cached = customCache?.[ori] || customCache?.[norm];
    if (cached?.length) return cached.map((s) => stripBannedCopy(s)).filter(Boolean);
    const shortOri = cleanGoalPhrase(ori, 18).toLowerCase();
    return [`Thử 15 phút: ${shortOri}`, `Lên 1 bước nhỏ về ${shortOri}`];
  };

  const targets = [2, 2, 1];
  const result: OrientationQuickChip[] = [];
  const seenLabels = new Set<string>();

  validOrientations.forEach((ori, idx) => {
    const quota = targets[idx] ?? 1;
    const pool = getPool(ori);
    let picked = 0;
    for (const label of pool) {
      const clean = stripBannedCopy(label);
      const normLabel = normalizeVietnameseMatch(clean);
      if (!clean || seenLabels.has(normLabel)) continue;
      seenLabels.add(normLabel);
      result.push({ label: clean, matchedOrientation: ori });
      picked += 1;
      if (picked >= quota) break;
    }
  });

  if (result.length < 5) {
    for (const ori of validOrientations) {
      for (const label of getPool(ori)) {
        const clean = stripBannedCopy(label);
        const normLabel = normalizeVietnameseMatch(clean);
        if (!clean || seenLabels.has(normLabel)) continue;
        seenLabels.add(normLabel);
        result.push({ label: clean, matchedOrientation: ori });
        if (result.length >= 5) return result;
      }
    }
  }

  if (result.length < 5) {
    for (const label of FL01_QUICK_CHIPS) {
      const normLabel = normalizeVietnameseMatch(label);
      if (seenLabels.has(normLabel)) continue;
      seenLabels.add(normLabel);
      result.push({ label, matchedOrientation: validOrientations[0] });
      if (result.length >= 5) break;
    }
  }

  return result.slice(0, 5);
}

export interface LocalOrientationMatchResult {
  confidence: 'high' | 'uncertain';
  matchedOrientation: string | null;
}

export function matchGoalToOrientationsLocal(
  goalText: string,
  orientations: readonly string[],
): LocalOrientationMatchResult {
  const normGoal = normalizeVietnameseMatch(goalText);
  if (!normGoal || normGoal.length < 3 || orientations.length === 0) {
    return { confidence: 'uncertain', matchedOrientation: null };
  }

  // Impulsive luxury purchase / shopping intent is classic FOMO -> never force-match to financial freedom locally
  if (/(mua\s+(iphone|ipad|macbook|dien thoai|xe|tui|ao|quan|giay|do cong nghe|do moi)|san sale|chot don|mua sam)/.test(normGoal)) {
    return { confidence: 'uncertain', matchedOrientation: null };
  }

  // Exact match against any chip from the user's current orientations
  for (const ori of orientations) {
    const normOri = normalizeVietnameseMatch(ori);
    const chipList = ORIENTATION_CHIP_NORM_MAP[normOri] || [];
    if (chipList.some((c) => normalizeVietnameseMatch(c) === normGoal)) {
      return { confidence: 'high', matchedOrientation: ori };
    }
  }

  let bestOri: string | null = null;
  let bestScore = 0;
  let secondScore = 0;

  for (const ori of orientations) {
    const normOri = normalizeVietnameseMatch(ori);
    let score = 0;

    if (normOri && normGoal.includes(normOri)) {
      score += 4;
    }

    const keywords = ORIENTATION_KEYWORDS[normOri] || [];
    for (const kw of keywords) {
      if (normGoal.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1.5;
      }
    }

    const oriTokens = normOri.split(' ').filter((w) => w.length >= 2 && !STOP_WORDS_MATCH.has(w));
    for (const tok of oriTokens) {
      if (new RegExp(`(^|\\s)${tok}(\\s|$)`).test(normGoal)) {
        score += 1;
      }
    }

    if (score > bestScore) {
      secondScore = bestScore;
      bestScore = score;
      bestOri = ori;
    } else if (score > secondScore) {
      secondScore = score;
    }
  }

  if (bestOri && bestScore >= 2 && bestScore - secondScore >= 0.5) {
    return { confidence: 'high', matchedOrientation: bestOri };
  }
  if (bestOri && bestScore >= 3) {
    return { confidence: 'high', matchedOrientation: bestOri };
  }

  return { confidence: 'uncertain', matchedOrientation: null };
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
    '5 phút': 'Liệt kê 3 đầu việc lặp lại hằng ngày muốn tự động hóa cho gọn',
    '10–15 phút': 'Thử viết 1 câu lệnh cụ thể cho tác vụ nhỏ nhất và kiểm tra kết quả',
    '20 phút': 'Tạo 1 bản nháp sản phẩm đầu tay bằng công cụ số rồi tự chỉnh lại',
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
  maxLen = 46,
): string {
  let cleaned = (rawTitle || '')
    .replace(/["“”]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  cleaned = stripBannedCopy(cleaned);
  if (
    !cleaned ||
    cleaned.includes('Bộ checklist khởi đầu') ||
    /(voucher|giảm\s*\d+%|mã ưu đãi)/i.test(cleaned)
  ) {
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
  const short = cleanGoalPhrase(goalTitle, 26);

  if (domain === 'design_ux') {
    return [
      {
        category: 'Bộ khung thực hành',
        title: 'Khung tóm tắt Case Study 4 phần gọn đẹp',
        benefit: 'Giúp bạn biến bản phác thảo đầu tay thành cấu trúc rõ ràng để bắt đầu Chặng 2.',
        unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để dùng ngay ở Chặng 2.',
        items: [
          'Mẫu 4 câu định vị vấn đề, vai trò cá nhân và quyết định thiết kế chính.',
          'Khung sắp xếp lưới trình bày trước – sau gọn gàng trên trang bìa.',
          '3 câu hỏi tự kiểm độ mạch lạc của câu chuyện dự án trong 5 phút.',
        ],
        nextDirection: 'Chọn đúng 1 dự án tâm đắc nhất và điền thử 4 phần khung này trước khi làm chi tiết.',
      },
      {
        category: 'Gỡ vướng & Nâng chất',
        title: 'Bộ tiêu chí rà UX & xử lý lỗi bố cục',
        benefit: 'Giúp bạn tự phát hiện điểm rối mắt và nâng độ chỉn chu trước khi chốt Portfolio.',
        unlockedNote: 'Đã lưu bộ tiêu chí Chặng 2 vào Hành trang để hoàn thiện bản cuối.',
        items: [
          'Bảng kiểm 7 điểm về phân cấp chữ, khoảng thở và độ tương phản trên di động.',
          'Cách xử lý nhanh khi giao diện có quá nhiều thẻ thông tin bị dàn trải.',
          'Gợi ý 3 câu mở đầu khi nhờ bạn bè góp ý thực tế trong 5 phút.',
        ],
        nextDirection: 'Gửi bản nháp đã rà qua 7 điểm kiểm tra này cho 1 đồng nghiệp xem lướt 30 giây.',
      },
      {
        category: 'Hướng mở rộng',
        title: 'Lộ trình trình bày & kết nối cộng đồng UX',
        benefit: 'Mở ra bước phát triển tiếp theo từ Portfolio hoàn chỉnh sang cơ hội nghề nghiệp thật.',
        unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
        items: [
          'Cấu trúc giới thiệu Portfolio trong 3 phút khi phỏng vấn hoặc gửi khách hàng.',
          'Danh mục 3 chủ đề bài viết chia sẻ góc nhìn thiết kế để xây dấu ấn cá nhân.',
          'Nhịp cập nhật 1 dự án nhỏ mỗi quý giúp hồ sơ luôn mới mẻ không áp lực.',
        ],
        nextDirection: 'Đăng 1 bài chia sẻ ngắn về quá trình làm Case Study vừa hoàn thành lên cộng đồng thiết kế.',
      },
    ];
  }

  if (domain === 'ai_tech') {
    return [
      {
        category: 'Bộ khung thực hành',
        title: 'Bộ mẫu rã việc & câu lệnh 3 lớp thực tế',
        benefit: 'Giúp bạn chuẩn hóa thao tác thử nghiệm ban đầu thành quy trình dùng lại cho Chặng 2.',
        unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để bạn dùng tiếp ở Chặng 2.',
        items: [
          'Khung 3 lớp: Bối cảnh – Đầu việc cụ thể – Định dạng đầu ra mong muốn.',
          '5 mẫu tóm tắt tài liệu và phác thảo ý tưởng tiết kiệm thời gian hằng ngày.',
          'Bảng chọn việc nào nên tự động hóa và việc nào cần giữ nét riêng.',
        ],
        nextDirection: 'Áp dụng khung 3 lớp vào 1 tác vụ quen thuộc nhất tuần này rồi lưu lại mẫu ưng ý.',
      },
      {
        category: 'Gỡ vướng & Nâng chất',
        title: 'Checklist kiểm chứng & tinh chỉnh đầu ra',
        benefit: 'Giúp bạn tự sửa những chỗ máy móc, thiếu tự nhiên trước khi áp dụng thật ở Chặng 3.',
        unlockedNote: 'Đã lưu bộ tiêu chí Chặng 2 vào Hành trang để bước vào Chặng 3.',
        items: [
          '4 bước rà lỗi logic, số liệu và giọng điệu trước khi gửi cho người khác.',
          'Mẹo xử lý khi công cụ số trả về kết quả quá chung chung hoặc sai ý.',
          'Cách lưu thư viện mẫu cá nhân thành 1 trang tra cứu nhanh trong 1 phút.',
        ],
        nextDirection: 'Soạn 1 quy chuẩn kiểm tra ngắn gồm 4 gạch đầu dòng ngay đầu tệp làm việc riêng.',
      },
      {
        category: 'Hướng mở rộng',
        title: 'Bản đồ ghép quy trình vào công việc thật',
        benefit: 'Mở rộng từ kỹ năng rời rạc sang quy trình khép kín giúp tăng hiệu suất bền vững.',
        unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang chặng tới.',
        items: [
          'Gợi ý 3 quy trình liên hoàn (nhập liệu – tổng hợp – trình bày) dễ nhân bản.',
          'Cách đo lại thời gian tiết kiệm được sau mỗi tuần áp dụng nhẹ nhàng.',
          'Đề xuất 2 chủ đề chuyên sâu tiếp theo nếu bạn muốn làm sản phẩm tự động hoàn chỉnh.',
        ],
        nextDirection: 'Chọn 1 quy trình tốn nhiều công nhất tuần qua để tự động hóa khâu đầu vào trước.',
      },
    ];
  }

  if (domain === 'language') {
    return [
      {
        category: 'Bộ khung thực hành',
        title: 'Bộ 15 mẫu câu mở đầu & nối ý giao tiếp',
        benefit: 'Giúp bạn có sẵn cấu trúc câu tự nhiên để bước ngay vào Chặng 2 thực hành tình huống.',
        unlockedNote: 'Đã lưu bộ mẫu câu Chặng 1 vào Hành trang để dùng tiếp ở Chặng 2.',
        items: [
          '5 mẫu câu mở đầu và giới thiệu công việc ngắn gọn trong 30 giây.',
          '5 cụm từ nối ý và xác nhận lại thông tin khi nghe chưa bắt kịp nhịp.',
          '5 cách diễn đạt thay thế tự nhiên giúp câu nói bớt cứng và dễ nghe hơn.',
        ],
        nextDirection: 'Chọn 3 mẫu câu sát ngữ cảnh nhất để ghép vào đoạn hội thoại giả lập ở Chặng 2.',
      },
      {
        category: 'Gỡ vướng & Nâng chất',
        title: 'Bộ gỡ bí từ & tự rà phát âm trong 10 phút',
        benefit: 'Giúp bạn vượt qua nỗi ngại nói vấp và cải thiện độ rõ chữ trước Chặng về đích.',
        unlockedNote: 'Đã lưu bộ mẹo Chặng 2 vào Hành trang để chuẩn bị về đích Chặng 3.',
        items: [
          '3 cách diễn giải vòng khéo bằng từ đơn giản khi đột ngột quên từ vựng.',
          'Tiêu chí tự nghe lại bản thu âm 1 phút: tốc độ, trọng âm và ngữ điệu cuối câu.',
          'Mẹo luyện nhại theo đoạn thoại 60 giây giúp miệng quen nhịp nói tự nhiên.',
        ],
        nextDirection: 'Thu âm lại cùng 1 chủ đề sau 3 lần tập và so sánh độ trôi chảy với lần đầu tiên.',
      },
      {
        category: 'Hướng mở rộng',
        title: 'Hướng duy trì phản xạ & giao tiếp thực tế',
        benefit: 'Mở ra thói quen dùng ngoại ngữ nhẹ nhàng trong môi trường thật sau khi khép mục tiêu.',
        unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
        items: [
          'Gợi ý 2 không gian trao đổi nhóm nhỏ hoặc bạn đồng hành cùng trình độ.',
          'Lịch ôn 15 phút hai buổi mỗi tuần không cần nhồi từ vựng rời rạc.',
          'Định hướng bước kế tiếp: viết email công việc ngắn hoặc trình bày 3 phút.',
        ],
        nextDirection: 'Tìm 1 người bạn học cùng trình độ để hẹn nói chuyện 15 phút vào cuối tuần này.',
      },
    ];
  }

  if (domain === 'health') {
    return [
      {
        category: 'Bộ khung thực hành',
        title: 'Khung nhịp 15 phút chuẩn bị & hạ nhiệt cuối ngày',
        benefit: 'Giúp bạn khóa chặt thói quen nền tảng gọn nhẹ để tự tin bước vào Chặng 2.',
        unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để dùng tiếp ở Chặng 2.',
        items: [
          'Trình tự 3 bước hạ nhịp trước giờ nghỉ: tắt thông báo – dọn gọn – thả lỏng.',
          'Chuỗi 4 động tác giãn cơ cổ vai lưng tập ngay cạnh bàn làm việc trong 5 phút.',
          'Cách đánh dấu ngày giữ nhịp tối giản không gây áp lực điểm số.',
        ],
        nextDirection: 'Giữ đúng 1 khung giờ cố định trong 4 ngày tới trước khi nâng nhẹ thời lượng.',
      },
      {
        category: 'Gỡ vướng & Nâng chất',
        title: 'Cách nối lại nhịp khi lỡ bận hoặc mệt giữa tuần',
        benefit: 'Giúp bạn xử lý ngày trật nhịp mà không bỏ cuộc hay tự trách bản thân.',
        unlockedNote: 'Đã lưu bộ hướng dẫn Chặng 2 vào Hành trang để hoàn thiện Chặng 3.',
        items: [
          'Phiên bản rút gọn 5 phút dành riêng cho những hôm về muộn hoặc thiếu sức.',
          '3 dấu hiệu cơ thể báo quá tải để kịp giảm cường độ đúng lúc.',
          'Mẹo tự rà chất lượng giấc ngủ và mức năng lượng sáng hôm sau.',
        ],
        nextDirection: 'Chọn sẵn 1 bài tập nhẹ 5 phút làm phương án dự phòng cho ngày bận rộn nhất.',
      },
      {
        category: 'Hướng mở rộng',
        title: 'Lộ trình nâng sức bền & cân bằng sinh hoạt mới',
        benefit: 'Biến thói quen mới thành nhịp sống tự nhiên lâu dài và mở hướng chăm sóc sâu hơn.',
        unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
        items: [
          'Cách nâng thời lượng thêm 5 phút mỗi hai tuần mà cơ thể vẫn thấy dễ chịu.',
          'Gợi ý kết hợp vận động ngoài trời cuối tuần để đổi gió nhẹ nhàng.',
          'Khung theo dõi chu kỳ nghỉ ngơi – tập luyện phù hợp thể trạng cá nhân.',
        ],
        nextDirection: 'Lên lịch 1 buổi đi bộ hoặc giãn cơ ngoài trời 20 phút vào sáng cuối tuần.',
      },
    ];
  }

  if (domain === 'music' || domain === 'creator') {
    return [
      {
        category: 'Bộ khung thực hành',
        title: 'Khung kịch bản mở đầu 30 giây tự nhiên',
        benefit: 'Giúp bạn hết ngại lúc mới bắt đầu và có sẵn cấu trúc để quay thử ở Chặng 2.',
        unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để dùng tiếp ở Chặng 2.',
        items: [
          'Công thức 3 câu mở đầu ngắn gọn tạo cảm giác gần gũi ngay từ giây thứ 5.',
          'Danh sách 5 chủ đề kể chuyện đời thường không cần chuẩn bị cầu kỳ.',
          'Checklist góc đặt máy, ánh sáng cửa sổ và thử âm thanh trong 3 phút.',
        ],
        nextDirection: 'Quay nháp 1 đoạn 45 giây theo công thức 3 câu này chỉ để tự mình xem lại.',
      },
      {
        category: 'Gỡ vướng & Nâng chất',
        title: 'Bộ tự rà nhịp nói & giữ chất riêng khi dựng',
        benefit: 'Giúp bạn sửa gọn đoạn ngập ngừng và nâng độ tự nhiên cho sản phẩm đầu tay.',
        unlockedNote: 'Đã lưu bộ tiêu chí Chặng 2 vào Hành trang để chuẩn bị Chặng 3.',
        items: [
          '5 điểm tự kiểm khi xem lại bản nháp: âm lượng, nhịp thở, ánh mắt, độ rõ ý.',
          'Mẹo xử lý nhanh khi nói vấp mà không phải quay lại từ đầu cả đoạn dài.',
          'Kho lưu 10 ý tưởng dự phòng để không bị cạn đề tài vào tuần bận.',
        ],
        nextDirection: 'Chọn 1 đoạn nháp ưng ý nhất từ Chặng 2 để cắt gọn thành bản hoàn chỉnh 60 giây.',
      },
      {
        category: 'Hướng mở rộng',
        title: 'Hướng ra đều sản phẩm & kết nối người xem thật',
        benefit: 'Giúp bạn bước ra khỏi giai đoạn tập nháp sang chia sẻ đều đặn không chạy đua lượt xem.',
        unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
        items: [
          'Nhịp ra 1 sản phẩm ngắn mỗi tuần phù hợp quỹ thời gian rảnh hiện tại.',
          'Cách đọc phản hồi đầu tiên để tinh chỉnh nội dung mà giữ được niềm vui.',
          'Gợi ý hướng phát triển tiếp: chuỗi chuyên đề nhỏ 3 phần cùng chủ đề.',
        ],
        nextDirection: 'Gửi bản hoàn chỉnh đầu tiên cho 2 người bạn tin tưởng trước khi đăng công khai.',
      },
    ];
  }

  if (domain === 'finance_career') {
    return [
      {
        category: 'Bộ khung thực hành',
        title: 'Mẫu bảng rà soát mục tiêu & nguồn lực tuần',
        benefit: 'Giúp bạn có bức tranh rõ ràng bằng con số cụ thể trước khi triển khai sâu ở Chặng 2.',
        unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để dùng tiếp ở Chặng 2.',
        items: [
          'Bảng 3 cột phân nhóm khoản ưu tiên / việc cần làm ngay trong tuần này.',
          'Quy trình rà soát 10 phút tối Chủ nhật giúp tuần mới bắt đầu gọn gàng.',
          'Mẫu ghi lại 1 chỉ số tiến bộ cụ thể sau mỗi tuần thực hành.',
        ],
        nextDirection: 'Điền trước bảng 3 cột với dữ liệu thật của tuần này làm nền cho Chặng 2.',
      },
      {
        category: 'Gỡ vướng & Nâng chất',
        title: 'Khung xử lý tình huống & nâng chất hồ sơ',
        benefit: 'Giúp bạn tự kiểm điểm nghẽn và chỉnh lại phương án trước khi đưa vào áp dụng thật.',
        unlockedNote: 'Đã lưu bộ tiêu chí Chặng 2 vào Hành trang để bước vào Chặng 3.',
        items: [
          'Checklist 5 câu hỏi rà độ thuyết phục của kế hoạch hoặc hồ sơ năng lực.',
          'Cách chia nhỏ mục tiêu lớn khi gặp biến động bất ngờ trong tháng.',
          'Mẫu 3 câu trao đổi, đàm phán rõ ràng và giữ thái độ bình tĩnh.',
        ],
        nextDirection: 'Rà lại kế hoạch Chặng 2 bằng 5 câu hỏi kiểm tra rồi chốt 1 bản tinh gọn.',
      },
      {
        category: 'Hướng mở rộng',
        title: 'Lộ trình nhân rộng & duy trì kỷ luật dài hạn',
        benefit: 'Mở ra bước phát triển kế tiếp sau khi mục tiêu ban đầu đã chạy ổn định.',
        unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
        items: [
          'Khung tổng kết theo tháng giúp nhận ra hướng nào sinh giá trị tốt nhất.',
          'Gợi ý 2 kỹ năng bổ trợ nên ghép thêm để tăng độ chủ động trong công việc.',
          'Nguyên tắc mở rộng quy mô từ từ mà vẫn giữ nhịp sống cân bằng.',
        ],
        nextDirection: 'Đặt lịch hẹn 15 phút cuối tháng trên lịch cá nhân để nhìn lại kết quả Chặng 3.',
      },
    ];
  }

  return [
    {
      category: 'Bộ khung thực hành',
      title: `Bộ khung thực hành đầu tay cho ${short}`,
      benefit: 'Biến bước thử đầu tiên thành cấu trúc gọn rõ để bạn triển khai thuận tay hơn ở Chặng 2.',
      unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để dùng tiếp ở Chặng 2.',
      items: [
        `3 nguyên tắc cốt lõi giúp giữ đúng trọng tâm khi bắt đầu ${short}.`,
        'Mẫu ghi chú 3 dòng sau mỗi buổi thực hành để nhận ra điểm vừa tay nhất.',
        'Gợi ý chia 1 phiên 15 phút sao cho gọn mà không bị ngợp lúc mới khởi động.',
      ],
      nextDirection: 'Áp dụng thử ngay bộ khung này vào đầu bài đầu tiên của Chặng 2.',
    },
    {
      category: 'Gỡ vướng & Nâng chất',
      title: 'Bộ tự kiểm & gỡ vướng khi gặp điểm khựng',
      benefit: 'Giúp bạn tự nhìn lại đầu ra Chặng 2, sửa lỗi phổ biến và tự tin bước vào Chặng về đích.',
      unlockedNote: 'Đã lưu bộ tiêu chí Chặng 2 vào Hành trang để hoàn thiện Chặng 3.',
      items: [
        '4 tiêu chí nhanh tự kiểm độ gọn và tính thực tế của sản phẩm mẫu.',
        'Cách thu gọn phạm vi khi thấy nản hoặc mất hứng giữa chừng.',
        'Gợi ý hỏi ý kiến 1 người có kinh nghiệm trong 5 phút cho đúng chỗ vướng.',
      ],
      nextDirection: 'Chọn đúng 1 điểm còn lấn cấn nhất ở bản thử và tinh chỉnh lại 1 vòng.',
    },
    {
      category: 'Hướng mở rộng',
      title: `Hướng mở rộng sau khi xong ${short}`,
      benefit: 'Mở ra chặng phát triển kế tiếp để thành quả hiện tại tiếp tục sinh giá trị lâu dài.',
      unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
      items: [
        'Gợi ý 2 bước nâng cấp tự nhiên khi bạn muốn đào sâu hơn chủ đề này.',
        'Nhịp duy trì tối giản 1–2 buổi mỗi tuần để không bị mai một sau mục tiêu.',
        'Cách đóng gói lại thành quả hiện tại làm điểm tựa cho mục tiêu mới.',
      ],
      nextDirection: 'Dành 10 phút ghi lại điều tâm đắc nhất rồi chọn 1 bước mở rộng vừa sức.',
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
  const [tpl1, tpl2, tpl3] = pickSmartRewardTemplates(goalLabel);

  const smartSteps = buildSmartMicrostepsFallback(goalLabel);

  const step1: MicroStep = {
    id: `step-${ts}-1-1`,
    title: stripBannedCopy(params.firstStepTitle?.trim() || smartSteps['5 phút']),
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
        label: `PHẦN THƯỞNG CHẶNG 1 · ${tpl1.category.toUpperCase()}`,
        category: tpl1.category,
        title: tpl1.title,
        benefit: tpl1.benefit,
        nextDirection: tpl1.nextDirection,
        source: rewardSource,
        unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 1',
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
          scheduleLabel: 'Chặng 2',
          done: false,
        },
        {
          id: `step-${ts}-2-2`,
          title: `Thực hành từng phần nhỏ để ghép thành mẫu ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Chặng 2',
          done: false,
        },
        {
          id: `step-${ts}-2-3`,
          title: 'Tự rà soát lại điểm chưa mượt và sửa nhẹ 1 vòng',
          durationLabel: '10–15 phút',
          scheduleLabel: 'Chặng 2',
          done: false,
        },
        {
          id: `step-${ts}-2-4`,
          title: `Xuất hoàn chỉnh 1 mẫu thử đầu tiên của ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Chặng 2',
          done: false,
        },
      ],
      reward: {
        label: `PHẦN THƯỞNG CHẶNG 2 · ${tpl2.category.toUpperCase()}`,
        category: tpl2.category,
        title: tpl2.title,
        benefit: tpl2.benefit,
        nextDirection: tpl2.nextDirection,
        source: rewardSource,
        unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 2',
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
          scheduleLabel: 'Chặng 3',
          done: false,
        },
        {
          id: `step-${ts}-3-2`,
          title: `Tinh chỉnh cho gọn đẹp để sẵn sàng dùng thật ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Chặng 3',
          done: false,
        },
        {
          id: `step-${ts}-3-3`,
          title: `Thử áp dụng vào 1 tình huống thật đầu tiên với ${short}`,
          durationLabel: '20 phút',
          scheduleLabel: 'Chặng 3',
          done: false,
        },
        {
          id: `step-${ts}-3-4`,
          title: 'Rút ra bài học gọn và khép chặng nhẹ nhàng',
          durationLabel: '10–15 phút',
          scheduleLabel: 'Chặng 3',
          done: false,
        },
      ],
      reward: {
        label: `PHẦN THƯỞNG CHẶNG 3 · ${tpl3.category.toUpperCase()}`,
        category: tpl3.category,
        title: tpl3.title,
        benefit: tpl3.benefit,
        nextDirection: tpl3.nextDirection,
        source: rewardSource,
        unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 3',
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
  const migratedSteps = phase.steps.map((s) => {
    const baseTitle = isLegacyFallbackStepTitle(s.title)
      ? smartSteps[s.durationLabel] || smartSteps['10–15 phút']
      : s.title;
    return {
      ...s,
      title: stripBannedCopy(baseTitle),
      scheduleLabel: stripBannedCopy(s.scheduleLabel),
    };
  });

  const r = phase.reward;
  const tpl = pickSmartRewardTemplates(goalTitle)[phase.index - 1] || pickSmartRewardTemplates(goalTitle)[0];
  const hasCommercialOrLegacy =
    !r ||
    !r.title ||
    !r.category ||
    !r.benefit ||
    !r.nextDirection ||
    Boolean(r.promoCode) ||
    /(voucher|giảm\s*\d+%|mã giảm|đợt|hành trang mở khóa|ai đề xuất|\bAI\b|bộ checklist khởi đầu|tiêu chí tự kiểm & mẫu nâng cấp|bộ khung duy trì nhịp ổn định)/i.test(
      `${r.label} ${r.title} ${r.unlockedNote} ${(r.items || []).join(' ')}`,
    );

  const cleanedTitle = cleanPhaseTitle(phase.title, phase.title);

  if (!hasCommercialOrLegacy) {
    return {
      ...phase,
      title: stripBannedCopy(cleanedTitle),
      steps: migratedSteps,
    };
  }

  const inferredSource: 'ai' | 'fallback' =
    r?.source || (roadmapStatus === 'ready' ? 'ai' : 'fallback');

  return {
    ...phase,
    title: stripBannedCopy(cleanedTitle),
    steps: migratedSteps,
    reward: {
      label: `PHẦN THƯỞNG CHẶNG ${phase.index} · ${tpl.category.toUpperCase()}`,
      category: tpl.category,
      title: tpl.title,
      benefit: tpl.benefit,
      nextDirection: tpl.nextDirection,
      source: inferredSource,
      unlockCondition: `Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng ${phase.index}`,
      unlockedNote: tpl.unlockedNote,
      items: tpl.items,
    },
  };
}

export function ensureGoalPhases(goal: GoalItem): GoalItem {
  if (Array.isArray(goal.phases) && goal.phases.length === 3) {
    const needsMigrate = goal.phases.some(
      (p) =>
        /^(?:chặng|đợt|giai\s*đoạn|bước|phần)\s*\d+/i.test(p.title || '') ||
        /\b(đợt|ai)\b/i.test(`${p.title} ${p.reward?.label} ${p.reward?.title} ${p.reward?.unlockCondition}`) ||
        Boolean(p.reward?.promoCode) ||
        !p.reward?.category ||
        !p.reward?.benefit ||
        !p.reward?.nextDirection ||
        p.steps.some((s) => isLegacyFallbackStepTitle(s.title) || /\bđợt\b|\bAI\b/.test(`${s.title} ${s.scheduleLabel}`)),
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
    fb[0].steps = legacySteps.map((s) => ({
      ...s,
      title: stripBannedCopy(s.title),
      scheduleLabel: stripBannedCopy(s.scheduleLabel),
    }));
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
        id: 'goal-english-work',
        title: 'Luyện tiếng Anh giao tiếp cho công việc',
        orientationTag: 'Học kỹ năng mới',
        status: 'active',
        createdAt: now - 48 * hour,
        filterSnapshot: { s1: 2, s2: 3 },
        roadmapStatus: 'ready',
        phases: [
          {
            id: 'phase-en-1',
            index: 1,
            title: 'Phản xạ câu ngắn hằng ngày',
            status: 'active',
            unlockedReward: false,
            steps: [
              {
                id: 'step-en-1',
                title: 'Chọn 5 cụm từ giao tiếp hay dùng nhất trong buổi họp tuần',
                durationLabel: '5 phút',
                scheduleLabel: 'Đã xong',
                done: true,
                completedAt: now - 36 * hour,
              },
              {
                id: 'step-en-2',
                title: 'Nghe 1 đoạn hội thoại công việc 3 phút và nhại lại ngữ điệu',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đã xong',
                done: true,
                completedAt: now - 24 * hour,
              },
              {
                id: 'step-en-3',
                title: 'Viết nháp 4 câu ngắn tóm tắt tiến độ công việc hằng ngày',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Đã xong',
                done: true,
                completedAt: now - 16 * hour,
              },
              {
                id: 'step-en-4',
                title: 'Thu âm thử 1 phút tự giới thiệu công việc bằng tiếng Anh',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Trưa nay',
                done: false,
              },
            ],
            reward: {
              label: 'PHẦN THƯỞNG CHẶNG 1 · BỘ KHUNG THỰC HÀNH',
              category: 'Bộ khung thực hành',
              title: 'Bộ 15 mẫu câu mở đầu & nối ý khi họp',
              benefit: 'Giúp bạn có sẵn cấu trúc câu tự nhiên để bước ngay vào Chặng 2 thực hành tình huống.',
              nextDirection: 'Chọn 3 mẫu câu hợp vai trò của bạn nhất để ghép vào đoạn hội thoại giả lập ở Chặng 2.',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 1',
              unlockedNote: 'Đã lưu bộ khung Chặng 1 vào Hành trang để dùng tiếp ở Chặng 2.',
              items: [
                '5 mẫu câu chào hỏi và mở đầu buổi trao đổi công việc ngắn gọn.',
                '5 cụm từ nối ý và xác nhận lại thông tin khi nghe chưa bắt kịp.',
                '5 mẫu câu hẹn lịch hoặc đề xuất bước xử lý tiếp theo thật tự tin.',
              ],
            },
          },
          {
            id: 'phase-en-2',
            index: 2,
            title: 'Thực hành trao đổi theo tình huống',
            status: 'locked',
            unlockedReward: false,
            steps: [
              {
                id: `step-en-2-1`,
                title: 'Chọn 1 tình huống trao đổi với đồng nghiệp hay gặp nhất',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Chặng 2',
                done: false,
              },
              {
                id: `step-en-2-2`,
                title: 'Ghép 3 mẫu câu từ Hành trang thành đoạn đối đáp 60 giây',
                durationLabel: '20 phút',
                scheduleLabel: 'Chặng 2',
                done: false,
              },
              {
                id: `step-en-2-3`,
                title: 'Tự nghe lại bản thu và chỉnh cho rõ 2 chỗ dễ nuốt âm',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Chặng 2',
                done: false,
              },
              {
                id: `step-en-2-4`,
                title: 'Nói trôi chảy hết đoạn hội thoại mẫu không nhìn giấy',
                durationLabel: '20 phút',
                scheduleLabel: 'Chặng 2',
                done: false,
              },
            ],
            reward: {
              label: 'PHẦN THƯỞNG CHẶNG 2 · GỠ VƯỚNG & NÂNG CHẤT',
              category: 'Gỡ vướng & Nâng chất',
              title: 'Bộ gỡ bí từ & tự rà phát âm trong 10 phút',
              benefit: 'Giúp bạn vượt qua nỗi ngại nói vấp và tăng độ tự nhiên trước Chặng 3.',
              nextDirection: 'Thu âm lại cùng chủ đề sau 3 lần tập và so sánh độ mượt với bản đầu.',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 2',
              unlockedNote: 'Đã lưu bộ tiêu chí Chặng 2 vào Hành trang để chuẩn bị về đích.',
              items: [
                '3 cách diễn giải vòng khéo bằng từ đơn giản khi chợt quên từ vựng.',
                'Tiêu chí tự kiểm bản thu âm 1 phút: tốc độ, trọng âm và độ rõ ý.',
                'Mẹo tập nhại nhanh 60 giây giúp miệng quen nhịp nói tự nhiên.',
              ],
            },
          },
          {
            id: 'phase-en-3',
            index: 3,
            title: 'Tự tin trình bày ý tưởng hoàn chỉnh',
            status: 'locked',
            unlockedReward: false,
            steps: [
              {
                id: `step-en-3-1`,
                title: 'Soạn sườn 3 ý chính để trình bày 1 chủ đề chuyên môn quen thuộc',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Chặng 3',
                done: false,
              },
              {
                id: `step-en-3-2`,
                title: 'Tập trình bày trôi chảy 2 phút trước khi dùng trong cuộc họp thật',
                durationLabel: '20 phút',
                scheduleLabel: 'Chặng 3',
                done: false,
              },
              {
                id: `step-en-3-3`,
                title: 'Áp dụng thử 1 câu mở ý hoặc đặt câu hỏi trong buổi trao đổi thật',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Chặng 3',
                done: false,
              },
              {
                id: `step-en-3-4`,
                title: 'Ghi nhận cảm giác tiến bộ và giữ nhịp luyện đều 2 buổi/tuần',
                durationLabel: '10–15 phút',
                scheduleLabel: 'Chặng 3',
                done: false,
              },
            ],
            reward: {
              label: 'PHẦN THƯỞNG CHẶNG 3 · HƯỚNG MỞ RỘNG',
              category: 'Hướng mở rộng',
              title: 'Hướng duy trì phản xạ & giao tiếp thực tế',
              benefit: 'Giúp bạn biến kỹ năng mới thành phản xạ tự nhiên sau khi hoàn tất mục tiêu.',
              nextDirection: 'Tìm 1 bạn học cùng trình độ hoặc hẹn 15 phút nói tiếng Anh cuối tuần.',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 3',
              unlockedNote: 'Đã lưu hướng mở rộng Chặng 3 vào Hành trang tiếp theo của bạn.',
              items: [
                'Gợi ý 2 hình thức luyện nói nhóm nhỏ vừa sức, không gây áp lực.',
                'Nhịp ôn 15 phút hai buổi mỗi tuần mà không phải học thuộc rời rạc.',
                'Định hướng bước tiếp theo: viết email ngắn gọn hoặc trình bày 3 phút.',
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
    restDays: [],
    cooledFomoCount: 4,
    demoTimeOffsetMs: 0,
  };
}
