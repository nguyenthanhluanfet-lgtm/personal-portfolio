import React from 'react';
import {
  Award,
  BookOpen,
  Bot,
  Code2,
  Compass,
  Cpu,
  Eye,
  FileBadge2,
  FlaskConical,
  Folder,
  Layers,
  Star,
  Trophy,
} from 'lucide-react';
import { ShowcaseFolderIcon } from '../../types/portfolio';

export const SHOWCASE_ICON_OPTIONS: Array<{ value: ShowcaseFolderIcon; label: string }> = [
  { value: 'folder', label: 'Thư mục' },
  { value: 'layers', label: 'Tổng hợp' },
  { value: 'cpu', label: 'Phần cứng / IoT' },
  { value: 'bot', label: 'Robotics' },
  { value: 'eye', label: 'AI / Vision' },
  { value: 'book', label: 'Giáo dục / STEM' },
  { value: 'code', label: 'Phần mềm / Web' },
  { value: 'certificate', label: 'Chứng chỉ' },
  { value: 'award', label: 'Chứng nhận' },
  { value: 'trophy', label: 'Giải thưởng' },
  { value: 'flask', label: 'Nghiên cứu' },
  { value: 'compass', label: 'Hoạt động' },
  { value: 'star', label: 'Nổi bật' },
];

export const ShowcaseIcon: React.FC<{
  icon?: ShowcaseFolderIcon | string;
  size?: number;
  className?: string;
}> = ({ icon = 'folder', size = 16, className }) => {
  const props = { size, strokeWidth: 1.65, className };

  switch (icon) {
    case 'layers':
      return <Layers {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'bot':
      return <Bot {...props} />;
    case 'eye':
      return <Eye {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'award':
      return <Award {...props} />;
    case 'certificate':
      return <FileBadge2 {...props} />;
    case 'trophy':
      return <Trophy {...props} />;
    case 'flask':
      return <FlaskConical {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'star':
      return <Star {...props} />;
    case 'folder':
    default:
      return <Folder {...props} />;
  }
};
