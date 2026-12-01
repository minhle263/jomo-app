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
  partnerName: string;
  perkType: string;
  title: string;
  whyItFits: string;
  items: string[];
  partnerCode: string;
  source?: 'ai' | 'fallback';
  unlockCondition: string;
  unlockedNote: string;
  /** @deprecated Legacy fields kept optional only for old state migration checks */
  category?: RewardCategory;
  benefit?: string;
  nextDirection?: string;
  promoCode?: string;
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
  partnerName: string;
  perkType: string;
  title: string;
  whyItFits: string;
  items: string[];
  partnerCode: string;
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
  maxLen = 42,
): string {
  let cleaned = (rawTitle || '')
    .replace(/["“”]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  cleaned = stripBannedCopy(cleaned);
  if (
    !cleaned ||
    /(bộ checklist|bộ mẫu câu|tài liệu tự tìm|voucher|giảm\s*\d+%|giảm giá|mã ưu đãi|\bAI\b)/i.test(cleaned)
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
    if (idx >= 16 && idx <= maxLen) {
      return cleaned.slice(0, idx).trim();
    }
  }
  return fallbackTitle;
}

export function pickSmartRewardTemplates(
  goalTitle: string,
): [RewardPhaseTemplate, RewardPhaseTemplate, RewardPhaseTemplate] {
  const domain = detectGoalDomain(goalTitle);
  const short = cleanGoalPhrase(goalTitle, 24);

  if (domain === 'design_ux') {
    return [
      {
        partnerName: 'Figma',
        perkType: 'Trải nghiệm sản phẩm',
        title: '1 tháng trải nghiệm Figma Professional',
        whyItFits: 'Mở trọn bộ công cụ Component & Auto Layout để dựng Case Study ở Chặng 2 gọn mượt hơn.',
        items: [
          'Sử dụng không giới hạn thư viện Design System & chế độ làm việc nhóm.',
          'Truy cập bộ Figma Config Showcase template chính thức từ cộng đồng đối tác.',
          'Kích hoạt nhanh không cần gắn thẻ thanh toán cho thành viên hoàn thành Chặng 1.',
        ],
        partnerCode: 'JOMO-FIGMA1',
        unlockedNote: 'Đã mở khóa đặc quyền trải nghiệm Figma từ Chặng 1.',
      },
      {
        partnerName: 'TopCV',
        perkType: 'Đánh giá chuyên sâu',
        title: '1 lượt góp ý hồ sơ từ chuyên gia TopCV',
        whyItFits: 'Giúp kiểm tra mức độ thuyết phục của hồ sơ thiết kế & Portfolio trước khi hoàn tất Chặng 3.',
        items: [
          'Nhận nhận xét chi tiết từ đội ngũ cố vấn tuyển dụng ngành Product Design.',
          'Đánh giá cấu trúc trình bày thành tích dự án theo chuẩn nhà tuyển dụng Việt Nam.',
          'Mở khóa hồ sơ gợi ý ứng tuyển chọn lọc không cần rải đơn hàng loạt.',
        ],
        partnerCode: 'JOMO-TOPCV2',
        unlockedNote: 'Đã mở khóa lượt đánh giá chuyên sâu cùng TopCV.',
      },
      {
        partnerName: 'Design Mentor VN',
        perkType: 'Đồng hành 1-1',
        title: '1 buổi góp ý Portfolio 1-1 cùng Senior',
        whyItFits: 'Dấu mốc về đích giúp bạn chốt lại Portfolio hoàn chỉnh để tự tin ứng tuyển hoặc nhận dự án.',
        items: [
          '01 phiên trao đổi trực tiếp 30 phút rà soát cách kể chuyện trong từng Case Study.',
          'Định hướng điểm nhấn cá nhân và gợi ý lộ trình phỏng vấn Product Designer.',
          'Kèm bản ghi âm & tóm tắt 3 điểm chỉnh sửa đắt giá sau buổi gặp.',
        ],
        partnerCode: 'JOMO-UX1ON1',
        unlockedNote: 'Đã mở khóa buổi đồng hành 1-1 cùng Design Mentor VN.',
      },
    ];
  }

  if (domain === 'ai_tech') {
    return [
      {
        partnerName: 'Notion',
        perkType: 'Trải nghiệm sản phẩm',
        title: '1 tháng gói Notion Plus & bộ mẫu thực hành',
        whyItFits: 'Giúp bạn tổ chức quy trình làm việc, kho câu lệnh và sản phẩm mẫu gọn nhẹ ngay ở Chặng 2.',
        items: [
          'Mở khóa không giới hạn khối lưu trữ & phân quyền cộng tác trên Notion Plus.',
          'Kèm bộ Notion Workspace mẫu từ đối tác để theo dõi từng tác vụ thực hành.',
          'Trải nghiệm trọn 30 ngày không cần khai báo thẻ thanh toán quốc tế.',
        ],
        partnerCode: 'JOMO-NOTION',
        unlockedNote: 'Đã mở khóa gói trải nghiệm Notion Plus Chặng 1.',
      },
      {
        partnerName: 'MindX',
        perkType: 'Đánh giá chuyên sâu',
        title: '1 suất Workshop & chấm sản phẩm từ MindX',
        whyItFits: 'Cho phép bạn thử nghiệm ý tưởng với sự phản biện thực tế trước khi hoàn thiện ở Chặng 3.',
        items: [
          '01 vé tham dự buổi thực hành ứng dụng công cụ số theo nhóm nhỏ tại MindX.',
          'Nhận góp ý trực tiếp về tính thực tế và quy trình hoàn thiện cho sản phẩm mẫu.',
          'Truy cập kho Case Study thực chiến nội bộ dành riêng cho thành viên đối tác.',
        ],
        partnerCode: 'JOMO-MINDX2',
        unlockedNote: 'Đã mở khóa suất tham gia & góp ý cùng MindX.',
      },
      {
        partnerName: 'Tech Mentor Hub',
        perkType: 'Đồng hành 1-1',
        title: '1 phiên cố vấn 1-1 tối ưu quy trình số',
        whyItFits: 'Giúp bạn chuẩn hóa thành quy trình thật chạy trơn tru trong công việc sau khi xong Chặng 3.',
        items: [
          '01 buổi rà soát trực tiếp 30 phút quy trình làm việc bạn vừa xây dựng.',
          'Tư vấn cách chọn đúng công cụ ổn định lâu dài thay vì thử tràn lan.',
          'Bản tóm tắt các bước mở rộng phù hợp đúng ngành nghề của bạn.',
        ],
        partnerCode: 'JOMO-HUB11',
        unlockedNote: 'Đã mở khóa phiên cố vấn 1-1 cùng Tech Mentor Hub.',
      },
    ];
  }

  if (domain === 'language') {
    return [
      {
        partnerName: 'ELSA Speak',
        perkType: 'Trải nghiệm sản phẩm',
        title: '14 ngày trải nghiệm gói ELSA Pro',
        whyItFits: 'Giúp bạn kiểm tra phát âm từng âm tiết khi bước sang Chặng 2 luyện nói theo tình huống.',
        items: [
          'Chấm điểm phát âm & ngữ điệu tức thì trên 100+ tình huống giao tiếp công sở.',
          'Lộ trình luyện phản xạ nghe – nói 10 phút/ngày không cần thẻ tín dụng.',
          'Mở khóa bài tập giới thiệu bản thân và trao đổi trong cuộc họp chuyên môn.',
        ],
        partnerCode: 'JOMO-ELSA14',
        unlockedNote: 'Đã mở khóa 14 ngày trải nghiệm gói ELSA Pro.',
      },
      {
        partnerName: 'Prep',
        perkType: 'Đánh giá chuyên sâu',
        title: '1 lượt chấm phát âm chi tiết tại Prep',
        whyItFits: 'Gỡ nhanh điểm nghẽn phát âm & dùng từ tự nhiên trước khi bước vào Chặng 3 trình bày hoàn chỉnh.',
        items: [
          '01 lượt kiểm tra trình độ nói & chấm điểm phát âm chi tiết trên nền tảng Prep.',
          'Nhận báo cáo 3 điểm nhấn cần chỉnh về trọng âm, tốc độ và cách nối câu.',
          'Gợi ý bài luyện ngắn phù hợp chính xác trình độ hiện tại của bạn.',
        ],
        partnerCode: 'JOMO-PREP01',
        unlockedNote: 'Đã mở khóa 1 lượt đánh giá chi tiết tại Prep.',
      },
      {
        partnerName: 'Cambly',
        perkType: 'Đồng hành 1-1',
        title: '1 buổi luyện nói 30 phút với gia sư bản xứ',
        whyItFits: 'Dấu mốc áp dụng thực tế giúp bạn tự tin trò chuyện tiếng Anh hoàn chỉnh sau 3 chặng.',
        items: [
          '01 phiên thực hành 1-1 kéo dài 30 phút cùng gia sư bản xứ trên Cambly.',
          'Chủ động chọn tình huống họp nhóm, phỏng vấn hoặc giao tiếp đời sống.',
          'Nhận lại bản ghi âm & ghi chú từ vựng hay từ chính buổi trò chuyện.',
        ],
        partnerCode: 'JOMO-CAMBLY',
        unlockedNote: 'Đã mở khóa buổi luyện nói 1-1 trên Cambly.',
      },
    ];
  }

  if (domain === 'health') {
    return [
      {
        partnerName: 'Sleep Cycle',
        perkType: 'Trải nghiệm sản phẩm',
        title: '14 ngày trải nghiệm Sleep Cycle Premium',
        whyItFits: 'Giúp bạn theo dõi nhịp nghỉ ngơi tự nhiên và củng cố thói quen nền tảng sang Chặng 2.',
        items: [
          'Phân tích chu kỳ giấc ngủ nhẹ nhàng kèm báo thức đúng pha tỉnh táo.',
          'Mở khóa thư viện âm thanh thư giãn & hướng dẫn hạ nhịp buổi tối.',
          'Kích hoạt tức thì 14 ngày dùng thử đầy đủ không tự động gia hạn.',
        ],
        partnerCode: 'JOMO-SLEEP2',
        unlockedNote: 'Đã mở khóa 14 ngày trải nghiệm Sleep Cycle Premium.',
      },
      {
        partnerName: 'Strava',
        perkType: 'Đánh giá chuyên sâu',
        title: '1 tháng Strava Subscription & phân tích nhịp',
        whyItFits: 'Giúp đo lường sức bền vừa sức và điều chỉnh cường độ vận động hợp lý ở Chặng 2–3.',
        items: [
          'Mở khóa biểu đồ theo dõi nhịp vận động và thời gian phục hồi cá nhân.',
          'Tham gia câu lạc bộ vận động nhẹ giữ nhịp không đặt nặng thành tích.',
          'Tặng kèm huy hiệu thử thách chặng đồng hành cùng cộng đồng JOMO.',
        ],
        partnerCode: 'JOMO-STRAVA',
        unlockedNote: 'Đã mở khóa 1 tháng Strava Subscription từ đối tác.',
      },
      {
        partnerName: 'Coolmate',
        perkType: 'Đồng hành 1-1',
        title: 'Bộ kit trải nghiệm thể thao Coolmate Active',
        whyItFits: 'Phần quà hiện vật chúc mừng bạn duy trì đều nhịp sống khỏe mạnh trọn vẹn cả 3 chặng.',
        items: [
          '01 bộ trải nghiệm áo tập thoáng khí & băng đô cổ tay dòng Active từ Coolmate.',
          'Quà tặng tri ân thiết kế riêng cho thành viên cán đích Chặng 3.',
          'Miễn phí giao hàng tận nơi qua mã xác nhận thành tựu đối tác.',
        ],
        partnerCode: 'JOMO-COOL3',
        unlockedNote: 'Đã mở khóa bộ kit trải nghiệm từ Coolmate.',
      },
    ];
  }

  if (domain === 'music' || domain === 'creator') {
    return [
      {
        partnerName: 'CapCut',
        perkType: 'Trải nghiệm sản phẩm',
        title: '14 ngày trải nghiệm CapCut Pro Studio',
        whyItFits: 'Giúp bạn dựng thử bản nháp hình ảnh & âm thanh mượt mà hơn ngay khi bước sang Chặng 2.',
        items: [
          'Mở khóa bộ lọc âm thanh khử ồn và hiệu ứng chữ tối giản bản Pro.',
          'Xuất video chất lượng cao không dính watermark để lưu làm bản mẫu.',
          'Dùng thử trọn 14 ngày không yêu cầu thông tin thanh toán.',
        ],
        partnerCode: 'JOMO-CAP14',
        unlockedNote: 'Đã mở khóa 14 ngày trải nghiệm CapCut Pro Studio.',
      },
      {
        partnerName: 'Metub Academy',
        perkType: 'Đánh giá chuyên sâu',
        title: '1 lượt góp ý video đầu tay từ Metub',
        whyItFits: 'Giúp bạn nhìn ra điểm giữ chân người xem tự nhiên trước khi đăng tải ở Chặng 3.',
        items: [
          'Đội ngũ cố vấn nội dung của Metub xem và góp ý 1 sản phẩm nháp của bạn.',
          'Nhận nhận xét cụ thể về 15 giây mở đầu, ánh sáng và chất lượng thu âm.',
          'Suất tham gia buổi chia sẻ kín dành cho nhà sáng tạo mới.',
        ],
        partnerCode: 'JOMO-METUB2',
        unlockedNote: 'Đã mở khóa lượt góp ý cùng Metub Academy.',
      },
      {
        partnerName: 'Spotify',
        perkType: 'Đồng hành 1-1',
        title: '2 tháng Spotify Premium & 1 buổi Mentor kênh',
        whyItFits: 'Tạo không gian cảm hứng bền vững và định hình phong cách riêng sau khi xong Chặng 3.',
        items: [
          '02 tháng nghe nhạc & podcast chất lượng cao không quảng cáo từ Spotify.',
          '01 phiên trao đổi định hướng phong cách 1-1 cùng nhà sáng tạo cộng tác.',
          'Gợi ý kế hoạch duy trì 1 sản phẩm/tuần phù hợp quỹ thời gian thật.',
        ],
        partnerCode: 'JOMO-SPOT3',
        unlockedNote: 'Đã mở khóa đặc quyền từ Spotify & đối tác sáng tạo.',
      },
    ];
  }

  if (domain === 'finance_career') {
    return [
      {
        partnerName: 'MoneyLover',
        perkType: 'Trải nghiệm sản phẩm',
        title: '3 tháng gói MoneyLover Plus quản lý quỹ',
        whyItFits: 'Cho bạn công cụ ghi nhận chi tiêu & theo dõi tiến độ tích lũy tự động ở Chặng 2–3.',
        items: [
          'Mở khóa không giới hạn ví mục tiêu & báo cáo dòng tiền trực quan hằng tuần.',
          'Đồng bộ nhiều thiết bị giúp bạn đối chiếu con số nhẹ nhàng trong 5 phút.',
          'Kích hoạt trọn vẹn 3 tháng trải nghiệm Plus không cần thẻ thanh toán.',
        ],
        partnerCode: 'JOMO-MLPLUS',
        unlockedNote: 'Đã mở khóa 3 tháng MoneyLover Plus cho Chặng 1.',
      },
      {
        partnerName: 'TopCV',
        perkType: 'Đánh giá chuyên sâu',
        title: '1 lượt chấm & tối ưu CV từ chuyên gia TopCV',
        whyItFits: 'Nâng ngay độ chỉn chu của hồ sơ năng lực trước khi bạn chủ động kết nối ở Chặng 3.',
        items: [
          '01 lượt rà soát cấu trúc CV và từ khóa kỹ năng bởi cố vấn nghề nghiệp TopCV.',
          'Gợi ý cách viết thành tích công việc cô đọng, nêu bật đúng giá trị thật.',
          'Mở tính năng xem mức độ phù hợp công việc ưu tiên trong 30 ngày.',
        ],
        partnerCode: 'JOMO-TOPCV2',
        unlockedNote: 'Đã mở khóa lượt tối ưu CV từ TopCV.',
      },
      {
        partnerName: 'FinPeace',
        perkType: 'Đồng hành 1-1',
        title: '1 phiên trao đổi lộ trình cùng Coach FinPeace',
        whyItFits: 'Giúp bạn chốt kế hoạch hành động tài chính & sự nghiệp dài hạn vững vàng sau Chặng 3.',
        items: [
          '01 phiên hỏi đáp 30 phút cùng cố vấn kế hoạch tài chính cá nhân tại FinPeace.',
          'Xây dựng quỹ dự phòng và phân bổ thu nhập phù hợp hoàn cảnh riêng.',
          'Nhận tài liệu tóm tắt mục tiêu quý để giữ nhịp ổn định lâu dài.',
        ],
        partnerCode: 'JOMO-FIN3',
        unlockedNote: 'Đã mở khóa phiên đồng hành cùng FinPeace.',
      },
    ];
  }

  return [
    {
      partnerName: 'Nhã Nam',
      perkType: 'Trải nghiệm sản phẩm',
      title: '14 ngày đọc thư viện Ebook chọn lọc Nhã Nam',
      whyItFits: `Mở rộng góc nhìn nền tảng về ${short} từ nguồn sách biên tập chuẩn mực trước khi bước sang Chặng 2.`,
      items: [
        'Đọc miễn phí bộ sưu tập đầu sách phát triển kỹ năng & tư duy độc quyền từ Nhã Nam.',
        'Kèm ấn phẩm tóm tắt ý chính biên soạn riêng cho thành viên mới bắt đầu.',
        'Kích hoạt 14 ngày đọc trọn vẹn trên ứng dụng đối tác bằng mã trải nghiệm.',
      ],
      partnerCode: 'JOMO-NHANAM',
      unlockedNote: 'Đã mở khóa trải nghiệm thư viện Nhã Nam.',
    },
    {
      partnerName: 'Notion',
      perkType: 'Đánh giá chuyên sâu',
      title: '1 tháng Notion Plus & bộ mẫu từ đối tác',
      whyItFits: `Giúp bạn sắp xếp kết quả thử nghiệm của ${short} thật gọn gàng trước khi về đích ở Chặng 3.`,
      items: [
        'Trải nghiệm 30 ngày gói Notion Plus không giới hạn tệp đính kèm & lịch sử sửa.',
        'Tặng kèm Workspace độc quyền theo dõi tiến độ từng chặng do đối tác thiết kế.',
        'Hướng dẫn kích hoạt 1 chạm không cần liên kết thẻ ngân hàng.',
      ],
      partnerCode: 'JOMO-NOTION',
      unlockedNote: 'Đã mở khóa 1 tháng Notion Plus cho Chặng 2.',
    },
    {
      partnerName: 'Spiderum',
      perkType: 'Đồng hành 1-1',
      title: '1 phiên Workshop kín cùng Mentor Spiderum',
      whyItFits: `Tạo cơ hội chia sẻ thành quả ${short} và lắng nghe góc nhìn thực tế từ người đi trước.`,
      items: [
        '01 suất tham dự buổi chia sẻ & hỏi đáp chuyên sâu nhóm nhỏ cùng cộng đồng Spiderum.',
        'Cơ hội nhận góp ý trực tiếp cho dự án/mục tiêu bạn vừa hoàn thành.',
        'Tặng kèm 1 ấn phẩm số tuyển chọn từ mạng lưới tác giả đối tác.',
      ],
      partnerCode: 'JOMO-SPDR3',
      unlockedNote: 'Đã mở khóa suất Workshop kín cùng Spiderum.',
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
        label: `ĐẶC QUYỀN CHẶNG 1 · ${tpl1.partnerName.toUpperCase()}`,
        partnerName: tpl1.partnerName,
        perkType: tpl1.perkType,
        title: tpl1.title,
        whyItFits: tpl1.whyItFits,
        partnerCode: tpl1.partnerCode,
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
        label: `ĐẶC QUYỀN CHẶNG 2 · ${tpl2.partnerName.toUpperCase()}`,
        partnerName: tpl2.partnerName,
        perkType: tpl2.perkType,
        title: tpl2.title,
        whyItFits: tpl2.whyItFits,
        partnerCode: tpl2.partnerCode,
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
        label: `ĐẶC QUYỀN CHẶNG 3 · ${tpl3.partnerName.toUpperCase()}`,
        partnerName: tpl3.partnerName,
        perkType: tpl3.perkType,
        title: tpl3.title,
        whyItFits: tpl3.whyItFits,
        partnerCode: tpl3.partnerCode,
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
  const hasLegacyOrMissingPartner =
    !r ||
    !r.title ||
    !r.partnerName ||
    !r.whyItFits ||
    !r.partnerCode ||
    Boolean(r.promoCode) ||
    /(voucher|giảm\s*\d+%|mã giảm|đợt|hành trang mở khóa|ai đề xuất|\bAI\b|bộ checklist|bộ mẫu câu|tiêu chí tự kiểm|bộ khung)/i.test(
      `${r.label} ${r.title} ${r.unlockedNote} ${(r.items || []).join(' ')}`,
    );

  const cleanedTitle = cleanPhaseTitle(phase.title, phase.title);

  if (!hasLegacyOrMissingPartner) {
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
      label: `ĐẶC QUYỀN CHẶNG ${phase.index} · ${tpl.partnerName.toUpperCase()}`,
      partnerName: tpl.partnerName,
      perkType: tpl.perkType,
      title: tpl.title,
      whyItFits: tpl.whyItFits,
      partnerCode: tpl.partnerCode,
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
        !p.reward?.partnerName ||
        !p.reward?.whyItFits ||
        !p.reward?.partnerCode ||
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
              label: 'ĐẶC QUYỀN CHẶNG 1 · ELSA SPEAK',
              partnerName: 'ELSA Speak',
              perkType: 'Trải nghiệm sản phẩm',
              title: '14 ngày trải nghiệm gói ELSA Pro',
              whyItFits: 'Giúp bạn kiểm tra phát âm từng âm tiết khi bước sang Chặng 2 luyện nói theo tình huống.',
              partnerCode: 'JOMO-ELSA14',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 1',
              unlockedNote: 'Đã mở khóa 14 ngày trải nghiệm gói ELSA Pro.',
              items: [
                'Chấm điểm phát âm & ngữ điệu tức thì trên 100+ mẫu câu công sở thực tế.',
                'Lộ trình luyện phản xạ nghe – nói 10 phút/ngày không cần thẻ tín dụng.',
                'Mở khóa tình huống họp trực tuyến & tự giới thiệu dự án bằng tiếng Anh.',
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
              label: 'ĐẶC QUYỀN CHẶNG 2 · PREP',
              partnerName: 'Prep',
              perkType: 'Đánh giá chuyên sâu',
              title: '1 lượt chấm phát âm chi tiết tại Prep',
              whyItFits: 'Gỡ nhanh điểm nghẽn phát âm & dùng từ tự nhiên trước khi bước vào Chặng 3 trình bày hoàn chỉnh.',
              partnerCode: 'JOMO-PREP01',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 2',
              unlockedNote: 'Đã mở khóa 1 lượt chấm phát âm chi tiết tại Prep.',
              items: [
                '01 lượt chấm điểm phát âm & phản xạ giao tiếp công sở chi tiết từ Prep.',
                'Báo cáo 3 điểm chỉnh trọng âm, tốc độ và nối câu giúp nói trôi chảy hơn.',
                'Gợi ý bài tập ngắn bám sát đúng lỗ hổng cá nhân cho Chặng 3.',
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
              label: 'ĐẶC QUYỀN CHẶNG 3 · CAMBLY',
              partnerName: 'Cambly',
              perkType: 'Đồng hành 1-1',
              title: '1 buổi luyện nói 30 phút với gia sư bản xứ',
              whyItFits: 'Dấu mốc áp dụng thực tế giúp bạn tự tin trò chuyện tiếng Anh hoàn chỉnh sau 3 chặng.',
              partnerCode: 'JOMO-CAMBLY',
              source: 'ai',
              unlockCondition: 'Tự mở khóa khi bạn hoàn thành đủ 4 bước Chặng 3',
              unlockedNote: 'Đã mở khóa buổi luyện nói 1-1 trên Cambly.',
              items: [
                '01 phiên trao đổi trực tiếp 1-1 dài 30 phút với gia sư bản xứ trên Cambly.',
                'Chủ động chọn tình huống họp nhóm, phỏng vấn hoặc thuyết trình công việc.',
                'Nhận lại bản ghi & nhận xét ngắn từ gia sư ngay sau buổi thực hành.',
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
