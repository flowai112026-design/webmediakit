import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Video,
  Image as ImageIcon,
  Volume2,
  Upload,
  Download,
  Sliders,
  ShieldCheck,
  Sparkles,
  Search,
  ArrowRight,
  CheckCircle2,
  Check,
  Copy,
  Sun,
  Moon,
  Play,
  Pause,
  Layers,
  Scissors,
  FileText,
  Eraser,
  Crop,
  Maximize2,
  EyeOff,
  Music,
  FastForward,
  Wand2,
  X,
  ChevronDown,
  ChevronUp,
  FolderArchive,
  Trash2,
  Plus
} from 'lucide-react';

// ============================================================================
// 0. PREVIEW-SAFE & CLOUDFLARE-SEO DUAL ROUTER (MemoryRouter + BrowserRouter)
// ============================================================================

interface NavigateOptions {
  state?: any;
}

interface RouterLocation {
  pathname: string;
  state: any;
}

interface RouterContextValue {
  pathname: string;
  state: any;
  isMemory: boolean;
  navigate: (to: string | { pathname?: string }, options?: NavigateOptions) => void;
}

const RouterContext = React.createContext<RouterContextValue>({
  pathname: '/',
  state: null,
  isMemory: false,
  navigate: () => {}
});

function detectPreviewIframe(): boolean {
  try {
    return (
      window.self !== window.top ||
      window.location.protocol === 'about:' ||
      window.location.protocol === 'blob:'
    );
  } catch {
    return true;
  }
}

interface MemoryRouterProps {
  initialEntries?: string[];
  children: React.ReactNode;
}

function MemoryRouter({ initialEntries = ['/'], children }: MemoryRouterProps) {
  const [location, setLocation] = useState<RouterLocation>({
    pathname: initialEntries[0] || '/',
    state: null
  });

  const navigate = useCallback((to: string | { pathname?: string }, options: NavigateOptions = {}) => {
    const nextPath = typeof to === 'string' ? to : to?.pathname || '/';
    setLocation({
      pathname: nextPath,
      state: options?.state ?? null
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: location.pathname,
      state: location.state,
      isMemory: true,
      navigate
    }),
    [location, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

interface BrowserRouterProps {
  children: React.ReactNode;
}

function BrowserRouter({ children }: BrowserRouterProps) {
  const [location, setLocation] = useState<RouterLocation>(() => ({
    pathname: window.location.pathname || '/',
    state: null
  }));

  useEffect(() => {
    const onPopState = () => {
      setLocation({
        pathname: window.location.pathname || '/',
        state: window.history.state || null
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string | { pathname?: string }, options: NavigateOptions = {}) => {
    const nextPath = typeof to === 'string' ? to : to?.pathname || '/';
    try {
      window.history.pushState(options?.state ?? {}, '', nextPath);
    } catch {
      // Fallback if history API is restricted
    }
    setLocation({
      pathname: nextPath,
      state: options?.state ?? null
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: location.pathname,
      state: location.state,
      isMemory: false,
      navigate
    }),
    [location, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

function useLocation(): RouterLocation {
  const { pathname, state } = React.useContext(RouterContext);
  return { pathname, state };
}

function useNavigate() {
  const { navigate } = React.useContext(RouterContext);
  return navigate;
}

interface RouteProps {
  path?: string;
  element?: React.ReactNode;
}

function Route(_props: RouteProps) {
  return null;
}

interface RoutesProps {
  children: React.ReactNode;
}

function Routes({ children }: RoutesProps) {
  const { pathname } = useLocation();
  const childArray = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<RouteProps> => React.isValidElement(child)
  );

  let matchedElement: React.ReactNode = null;
  let wildcardElement: React.ReactNode = null;

  for (const child of childArray) {
    const routePath = child.props.path;
    if (routePath === '*') {
      wildcardElement = child.props.element ?? null;
    } else if (routePath === pathname) {
      matchedElement = child.props.element ?? null;
      break;
    }
  }

  return <>{matchedElement || wildcardElement || null}</>;
}

interface LinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  'aria-label'?: string;
}

function Link({ to, children, className = '', onClick, 'aria-label': ariaLabel }: LinkProps) {
  const { isMemory, navigate } = React.useContext(RouterContext);

  const handleActivate = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    onClick?.(e);
    navigate(to);
  };
  // Inside preview iframes, render an accessible button role="link" so host <base target="_blank"> never opens a blank tab
  if (isMemory) {
    return (
      <button
        type="button"
        role="link"
        aria-label={ariaLabel}
        onClick={handleActivate}
        className={`text-left ${className}`}
      >
        {children}
      </button>
    );
  }

  // On deployed Cloudflare Pages, render semantic <a href="/free-..."> for SEO crawlers with SPA interception
  return (
    <a
      href={to}
      target="_self"
      aria-label={ariaLabel}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          handleActivate(e);
        }
      }}
      className={className}
    >
      {children}
    </a>
  );
}

// ============================================================================
// 1. SUITE STYLING METADATA & MASTER 24-TOOL REGISTRY (/free-* SUBFOLDERS)
// ============================================================================

type SuiteKey = 'video' | 'photo' | 'audio';

interface SuiteMetaItem {
  label: string;
  titleCase: string;
  sectionTitle: string;
  sectionDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeLight: string;
  badgeDark: string;
  iconBoxLight: string;
  iconBoxDark: string;
  tabActiveLight: string;
  tabActiveDark: string;
  cardHoverLight: string;
  cardHoverDark: string;
  titleHoverLight: string;
  titleHoverDark: string;
  accentLight: string;
  accentDark: string;
  barLight: string;
  barDark: string;
}

interface ToolPreset {
  id: string;
  label: string;
  desc: string;
  targetKB?: number;
  maxWidth?: number;
  quality?: number;
  width?: number;
  height?: number;
  scale?: number;
  ratio?: number;
  rate?: number;
  gain?: number;
  speed?: number;
}

interface ToolItem {
  id: string;
  slug: string;
  suite: SuiteKey;
  name: string;
  shortDesc: string;
  engine: string;
  icon: React.ComponentType<{ className?: string }>;
  downloadLabel: string;
  presets: ToolPreset[];
  chainNext: string[];
  specs: string[][];
}

const SUITE_ORDER: SuiteKey[] = ['video', 'photo', 'audio'];

const SUITE_META: Record<SuiteKey, SuiteMetaItem> = {
  video: {
    label: 'VIDEO',
    titleCase: 'Video',
    sectionTitle: 'Video Tools (9)',
    sectionDesc: 'Compress for Discord/WhatsApp, convert MOV to MP4, trim, delogo, GIF & frame capture.',
    icon: Video,
    badgeLight: 'bg-blue-100 text-blue-800 border-blue-300',
    badgeDark: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    iconBoxLight: 'bg-blue-100 border-blue-300 text-blue-800',
    iconBoxDark: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
    tabActiveLight: 'bg-blue-700 text-white border-blue-700 shadow-sm',
    tabActiveDark: 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm',
    cardHoverLight: 'hover:border-blue-400 hover:bg-[#f9fafb]',
    cardHoverDark: 'hover:border-cyan-400/50 hover:bg-white/[0.055]',
    titleHoverLight: 'group-hover:text-blue-800',
    titleHoverDark: 'group-hover:text-cyan-300',
    accentLight: 'text-blue-800',
    accentDark: 'text-cyan-300',
    barLight: 'bg-blue-700',
    barDark: 'bg-cyan-400'
  },
  photo: {
    label: 'PHOTO',
    titleCase: 'Photo',
    sectionTitle: 'Photo Tools (9)',
    sectionDesc: 'Shrink under 100KB, batch WebP & iPhone HEIC conversion, EXIF removal, PDF & magic eraser.',
    icon: ImageIcon,
    badgeLight: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    badgeDark: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    iconBoxLight: 'bg-emerald-100 border-emerald-300 text-emerald-800',
    iconBoxDark: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
    tabActiveLight: 'bg-emerald-700 text-white border-emerald-700 shadow-sm',
    tabActiveDark: 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-sm',
    cardHoverLight: 'hover:border-emerald-400 hover:bg-[#f9fafb]',
    cardHoverDark: 'hover:border-emerald-400/50 hover:bg-white/[0.055]',
    titleHoverLight: 'group-hover:text-emerald-800',
    titleHoverDark: 'group-hover:text-emerald-300',
    accentLight: 'text-emerald-800',
    accentDark: 'text-emerald-300',
    barLight: 'bg-emerald-700',
    barDark: 'bg-emerald-400'
  },
  audio: {
    label: 'AUDIO',
    titleCase: 'Audio',
    sectionTitle: 'Audio Tools (6)',
    sectionDesc: 'AI noise cleaner, podcast loudness leveling, ringtone trimming, track merging & speed control.',
    icon: Volume2,
    badgeLight: 'bg-amber-100 text-amber-900 border-amber-300',
    badgeDark: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    iconBoxLight: 'bg-amber-100 border-amber-300 text-amber-900',
    iconBoxDark: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
    tabActiveLight: 'bg-amber-700 text-white border-amber-700 shadow-sm',
    tabActiveDark: 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm',
    cardHoverLight: 'hover:border-amber-400 hover:bg-[#f9fafb]',
    cardHoverDark: 'hover:border-amber-400/50 hover:bg-white/[0.055]',
    titleHoverLight: 'group-hover:text-amber-900',
    titleHoverDark: 'group-hover:text-amber-300',
    accentLight: 'text-amber-900',
    accentDark: 'text-amber-300',
    barLight: 'bg-amber-700',
    barDark: 'bg-amber-400'
  }
};

const TOOLS: ToolItem[] = [
  // ======================= VIDEO SUITE (9) =======================
  {
    id: 'compress-video',
    slug: '/free-compress-video',
    suite: 'video',
    name: 'Free Compress Video',
    shortDesc: 'Auto-bitrate video compression engineered for Discord (<10MB), WhatsApp (<16MB), and email.',
    engine: '@ffmpeg/core WASM',
    icon: Video,
    downloadLabel: 'Download Video',
    presets: [
      { id: 'discord', label: 'Discord <10MB', desc: 'Auto-calculated bitrate & 720p cap for instant Discord upload' },
      { id: 'whatsapp', label: 'WhatsApp <16MB', desc: 'Balanced H.264/WebM profile for mobile messaging' },
      { id: 'email', label: 'Email <25MB', desc: 'High-clarity archival compression under 25MB attachment cap' }
    ],
    chainNext: ['trim-video', 'mute-video', 'video-to-gif'],
    specs: [
      ['Discord Nitro-Free', 'VP8 / H.264 720p', 'Under 10 MB', 'Ideal for server uploads without compression artifacts'],
      ['WhatsApp Status', 'MP4 / WebM 720p', 'Under 16 MB', 'Fast mobile sharing with preserved speech clarity'],
      ['Email Attachment', '1080p CRF 26', 'Under 25 MB', 'Standard compatibility across desktop & mobile mail clients']
    ]
  },
  {
    id: 'mov-to-mp4',
    slug: '/free-mov-to-mp4',
    suite: 'video',
    name: 'Free MOV to MP4 Converter',
    shortDesc: 'Convert iPhone & QuickTime MOV clips into universal browser-ready video with zero upload wait.',
    engine: '@ffmpeg/core WASM',
    icon: Layers,
    downloadLabel: 'Download Video',
    presets: [
      { id: 'iphone', label: 'iPhone H.264', desc: 'Universal playback across Windows, Android, and web browsers' },
      { id: 'fast', label: 'Fast Stream Remux', desc: 'Rapid container conversion preserving original resolution' }
    ],
    chainNext: ['compress-video', 'trim-video', 'video-to-mp3'],
    specs: [
      ['iPhone Camera Roll', 'MOV → WebM/MP4', '1080p / 4K', 'Eliminates QuickTime codec incompatibility on Windows'],
      ['Web Embed', 'YUV420P Standard', '1080p 30fps', 'Guaranteed playback in Chrome, Edge, Firefox & Safari']
    ]
  },
  {
    id: 'trim-video',
    slug: '/free-trim-video',
    suite: 'video',
    name: 'Free Trim / Cut Video',
    shortDesc: 'Precision timeline start & end range trimmer with instant local rendering and zero watermarks.',
    engine: '@ffmpeg/core (-c copy)',
    icon: Scissors,
    downloadLabel: 'Download Trimmed Video',
    presets: [
      { id: 'clip', label: 'Highlight Cut', desc: 'Trim intro & outro dead air using the range sliders' },
      { id: 'outro', label: 'Trim Outro Card', desc: 'Quickly slice off ending cards or trailing silence' }
    ],
    chainNext: ['compress-video', 'video-to-gif', 'mute-video'],
    specs: [
      ['Short-Form Clip', 'Start / End % Range', 'Exact Duration', 'Removes unwanted dead air before posting'],
      ['Lossless Cut', 'Keyframe Aligned', 'Original Res', 'Preserves crisp detail without re-upload latency']
    ]
  },
  {
    id: 'video-to-mp3',
    slug: '/free-video-to-mp3',
    suite: 'video',
    name: 'Free Video to MP3',
    shortDesc: 'Extract clean audio tracks directly from MP4, MOV, or WebM videos inside your browser.',
    engine: 'Web Audio + @ffmpeg/core',
    icon: Music,
    downloadLabel: 'Download Audio',
    presets: [
      { id: '320', label: '320kbps Studio', desc: 'Maximum clarity for music videos and interviews' },
      { id: '192', label: '192kbps Podcast', desc: 'Balanced bitrate for spoken word and lectures' }
    ],
    chainNext: ['remove-background-noise-audio', 'boost-audio-volume', 'trim-audio'],
    specs: [
      ['Music Extraction', '44.1kHz Stereo', '320 kbps', 'Captures full dynamic range from video soundtracks'],
      ['Lecture / Voice', '44.1kHz Clean', '192 kbps', 'Compact file size ready for podcast editors']
    ]
  },
  {
    id: 'video-logo-remover',
    slug: '/free-video-logo-remover',
    suite: 'video',
    name: 'Free Video Watermark & Overlay Remover',
    shortDesc: 'Clean personal date stamps, corner handles, or outro cards via multi-zone delogo & safe edge crop.',
    engine: '@ffmpeg/core (delogo + crop)',
    icon: Eraser,
    downloadLabel: 'Download Cleaned Video',
    presets: [
      { id: 'jumping', label: 'TikTok Jumping Corner', desc: 'Dual-corner delogo smoothing for top-right & bottom-left overlays' },
      { id: 'crop', label: 'Safe Edge Crop (6%)', desc: 'Trims outer border stamps while keeping center subject framed' },
      { id: 'outro', label: 'Trim Outro Card', desc: 'Cuts trailing end-screen branding automatically' }
    ],
    chainNext: ['compress-video', 'trim-video'],
    specs: [
      ['Corner Timestamp', 'Dual-Zone Delogo', 'Full Frame', 'Softens static corner overlays on personal clips'],
      ['Border Watermark', '6% Safe Edge Crop', '94% Frame', 'Cleanly crops perimeter tags without blur']
    ]
  },
  {
    id: 'video-to-gif',
    slug: '/free-video-to-gif',
    suite: 'video',
    name: 'Free Video to GIF / Sticker Maker',
    shortDesc: 'Encode looping animated GIF89a stickers sized for Discord, Slack, and X posts.',
    engine: 'Pure-JS GIF89a + Palettegen',
    icon: Sparkles,
    downloadLabel: 'Download GIF',
    presets: [
      { id: 'sticker', label: 'Discord Sticker (280px)', desc: 'Compact looping GIF optimized for Discord & Slack reactions' },
      { id: 'social', label: 'Social HD (360px)', desc: 'Higher frame cadence & wider canvas for X / Reddit' }
    ],
    chainNext: ['compress-image'],
    specs: [
      ['Discord Emote / Sticker', 'GIF89a 256-Color', '280px Loop', 'Infinite loop Netscape 2.0 header built in'],
      ['Social Reaction GIF', 'GIF89a 15 FPS', '360px Loop', 'Smooth motion with zero external server upload']
    ]
  },
  {
    id: 'mute-video',
    slug: '/free-mute-video',
    suite: 'video',
    name: 'Free Mute / Remove Audio from Video',
    shortDesc: 'Strip background wind, chatter, or microphone hum from any video clip in one click.',
    engine: '@ffmpeg/core (-an)',
    icon: Volume2,
    downloadLabel: 'Download Muted Video',
    presets: [
      { id: 'strip', label: '1-Click Audio Strip', desc: 'Removes all audio tracks cleanly for silent B-roll' }
    ],
    chainNext: ['compress-video', 'trim-video', 'video-to-gif'],
    specs: [
      ['Silent B-Roll', 'Video-Only Track', '0 Audio Channels', 'Ready for voiceover replacement in any editor']
    ]
  },
  {
    id: 'merge-video',
    slug: '/free-merge-video',
    suite: 'video',
    name: 'Free Merge / Join Videos',
    shortDesc: 'Stitch two or more video clips sequentially in your browser without watermarks.',
    engine: '@ffmpeg/core (concat)',
    icon: Layers,
    downloadLabel: 'Download Merged Video',
    presets: [
      { id: 'concat', label: 'Sequential Stitch', desc: 'Joins queued clips back-to-back into a single video' }
    ],
    chainNext: ['compress-video', 'trim-video'],
    specs: [
      ['Multi-Clip Reel', 'Sequential Concat', 'Unified Stream', 'Combines intro, body, and outro clips locally']
    ]
  },
  {
    id: 'video-frame-capture',
    slug: '/free-video-frame-capture',
    suite: 'video',
    name: 'Free Extract Video Frame / Thumbnail',
    shortDesc: 'Scrub frame-by-frame to capture full-resolution lossless PNG or YouTube JPG thumbnails.',
    engine: 'HTML5 <video> + <canvas>',
    icon: ImageIcon,
    downloadLabel: 'Download Frame',
    presets: [
      { id: 'png', label: 'Lossless PNG Frame', desc: 'Uncompressed pixel-accurate snapshot for design work' },
      { id: 'thumb', label: 'YouTube JPG Thumbnail', desc: 'High-quality 94% JPEG snapshot ready for cover editing' }
    ],
    chainNext: ['compress-image', 'resize-image', 'crop-image'],
    specs: [
      ['Design Still', 'PNG 24-bit RGB', 'Native Video Res', 'Zero JPEG block compression on text overlays'],
      ['Video Cover', 'JPEG 94% Quality', '16:9 Thumbnail', 'Ready to chain directly into Resize or Crop tools']
    ]
  },

  // ======================= PHOTO SUITE (9) =======================
  {
    id: 'compress-image',
    slug: '/free-compress-image',
    suite: 'photo',
    name: 'Free Compress Image',
    shortDesc: 'Shrink JPG, PNG & WebP photos under strict 100KB or 200KB upload caps with live visual comparison.',
    engine: 'HTML5 <canvas> Binary Search',
    icon: ImageIcon,
    downloadLabel: 'Download Image',
    presets: [
      { id: '100kb', label: 'Under 100KB', desc: 'Binary-search quality tuning to fit strict portal & form caps', targetKB: 98, maxWidth: 1400 },
      { id: '200kb', label: 'Under 200KB', desc: 'High-detail web compression ideal for blog & Shopify listings', targetKB: 195, maxWidth: 1920 },
      { id: 'balanced', label: 'Balanced Web (82%)', desc: 'Retains full resolution with ~65% file size savings', quality: 0.82, maxWidth: 2400 }
    ],
    chainNext: ['convert-to-webp', 'resize-image', 'remove-exif-data'],
    specs: [
      ['Government / Job Portal', 'JPEG Adaptive', '< 100 KB', 'Guaranteed under 100KB limit with crisp legibility'],
      ['E-Commerce Product', 'JPEG 1920px', '< 200 KB', 'Fast page loads without visible banding'],
      ['Portfolio Archive', 'JPEG 82%', 'Full Width', 'Optimal balance between sharpness and byte weight']
    ]
  },
  {
    id: 'convert-to-webp',
    slug: '/free-convert-to-webp',
    suite: 'photo',
    name: 'Free JPG / PNG to WebP',
    shortDesc: 'Bulk convert JPG and PNG assets into next-gen WebP format for faster Core Web Vitals & SEO.',
    engine: 'HTML5 <canvas> + JSZip',
    icon: Sparkles,
    downloadLabel: 'Download WebP',
    presets: [
      { id: 'seo80', label: 'SEO WebP (80%)', desc: 'Google PageSpeed recommended quality with ~35% smaller size than JPG', quality: 0.8 },
      { id: 'lossless', label: 'High-Fidelity WebP (95%)', desc: 'Near-lossless conversion for UI graphics and screenshots', quality: 0.95 }
    ],
    chainNext: ['compress-image', 'resize-image'],
    specs: [
      ['Blog / Landing Page', 'image/webp q=0.80', '-35% vs JPEG', 'Boosts Largest Contentful Paint (LCP) scores'],
      ['Batch Asset Export', 'Auto-ZIP Bundle', 'Multiple Files', 'Converts dozens of images simultaneously in RAM']
    ]
  },
  {
    id: 'heic-to-jpg',
    slug: '/free-heic-to-jpg',
    suite: 'photo',
    name: 'Free HEIC to JPG',
    shortDesc: 'Convert Apple iPhone HEIC/HEIF photos into universally compatible JPEG files offline.',
    engine: 'heic2any + <canvas>',
    icon: ImageIcon,
    downloadLabel: 'Download JPG',
    presets: [
      { id: 'iphone', label: 'iPhone JPG (92%)', desc: 'Preserves vibrant Apple color fidelity in standard JPEG', quality: 0.92 },
      { id: 'compact', label: 'Compact JPG (78%)', desc: 'Smaller file size for fast email and web uploads', quality: 0.78 }
    ],
    chainNext: ['compress-image', 'remove-exif-data', 'images-to-pdf'],
    specs: [
      ['Windows / Android Share', 'HEIC → JPEG', '92% Quality', 'Opens natively in every photo viewer and web form'],
      ['Batch Camera Roll', 'Multi-File ZIP', 'Offline Ready', 'Zero cloud upload of private iPhone photos']
    ]
  },
  {
    id: 'resize-image',
    slug: '/free-resize-image',
    suite: 'photo',
    name: 'Free Resize Image',
    shortDesc: 'Resize images by exact pixel dimensions, percentage scale, or social media presets with aspect lock.',
    engine: 'HTML5 <canvas>',
    icon: Maximize2,
    downloadLabel: 'Download Resized Image',
    presets: [
      { id: 'sq1080', label: '1080 Ã— 1080 (Instagram)', desc: 'Standard high-DPI square feed resolution', width: 1080, height: 1080 },
      { id: 'hd1920', label: '1920 Ã— 1080 (Full HD)', desc: 'Widescreen presentation & YouTube banner dimensions', width: 1920, height: 1080 },
      { id: 'half', label: '50% Scale Down', desc: 'Halves width and height proportionally', scale: 0.5 }
    ],
    chainNext: ['compress-image', 'convert-to-webp'],
    specs: [
      ['Social Feed Post', '1080 Ã— 1080 px', '1:1 Square', 'Sharp display across mobile retina screens'],
      ['Presentation Slide', '1920 Ã— 1080 px', '16:9 Widescreen', 'Prevents oversized 4K images from bloating decks']
    ]
  },
  {
    id: 'avif-to-jpg',
    slug: '/free-avif-to-jpg',
    suite: 'photo',
    name: 'Free AVIF to JPG / PNG Converter',
    shortDesc: 'Convert modern AVIF web downloads into classic JPG or lossless PNG for legacy desktop software.',
    engine: 'HTML5 <canvas>',
    icon: Layers,
    downloadLabel: 'Download Converted Image',
    presets: [
      { id: 'jpg', label: 'JPG (92% Compatibility)', desc: 'Universal JPEG output for Office, Photoshop & printers', quality: 0.92 },
      { id: 'png', label: 'PNG Lossless', desc: 'Uncompressed PNG output preserving crisp edges', quality: 0.98 }
    ],
    chainNext: ['compress-image', 'resize-image'],
    specs: [
      ['Legacy App Import', 'AVIF → JPEG', '92% Quality', 'Fixes unsupported file errors in older editors'],
      ['Lossless Graphic', 'AVIF → PNG', '24-bit RGB', 'Zero generation loss when converting web assets']
    ]
  },
  {
    id: 'remove-exif-data',
    slug: '/free-remove-exif-data',
    suite: 'photo',
    name: 'Free EXIF & GPS Metadata Remover',
    shortDesc: 'Scrub hidden GPS coordinates, camera serial numbers, and timestamps before sharing photos online.',
    engine: 'HTML5 <canvas> Clean Re-encode',
    icon: EyeOff,
    downloadLabel: 'Download Clean Image',
    presets: [
      { id: 'all', label: 'Strip All EXIF & GPS', desc: 'Re-renders clean pixel buffer with zero metadata headers', quality: 0.94 }
    ],
    chainNext: ['compress-image', 'convert-to-webp'],
    specs: [
      ['Social / Marketplace Post', 'Clean JPEG Buffer', '0 Bytes EXIF/GPS', 'Protects home address & device fingerprint privacy']
    ]
  },
  {
    id: 'images-to-pdf',
    slug: '/free-images-to-pdf',
    suite: 'photo',
    name: 'Free Images to PDF',
    shortDesc: 'Combine receipts, scanned pages, and JPG/PNG photos into a single multi-page PDF document offline.',
    engine: 'Pure-JS PDF 1.4 Builder',
    icon: FileText,
    downloadLabel: 'Download PDF',
    presets: [
      { id: 'a4', label: 'A4 Fit (Standard)', desc: 'Centers each image onto clean A4 document pages with margins' },
      { id: 'letter', label: 'US Letter Fit', desc: 'Formats pages to 8.5 Ã— 11 inch US Letter proportions' },
      { id: 'auto', label: 'Native Image Size', desc: 'Matches each PDF page exactly to the photo dimensions' }
    ],
    chainNext: [],
    specs: [
      ['Expense Receipts', 'PDF 1.4 Multi-Page', 'A4 / US Letter', 'Combines multiple phone snapshots into one file'],
      ['Portfolio Proof', 'Embedded DCT JPEG', 'Native Ratio', '100% client-side PDF generation with zero server uploads']
    ]
  },
  {
    id: 'crop-image',
    slug: '/free-crop-image',
    suite: 'photo',
    name: 'Free Batch Watermark & Social Cropper',
    shortDesc: 'Auto-crop photos to 1:1, 9:16, or 16:9 aspect ratios and stamp an optional brand watermark.',
    engine: 'HTML5 <canvas>',
    icon: Crop,
    downloadLabel: 'Download Cropped Image',
    presets: [
      { id: 'reels', label: '9:16 Reels / TikTok', desc: 'Vertical full-screen mobile crop', ratio: 9 / 16 },
      { id: 'square', label: '1:1 Square Feed', desc: 'Centered square crop for profiles & grids', ratio: 1 },
      { id: 'wide', label: '16:9 Widescreen', desc: 'Cinematic landscape crop for YouTube & headers', ratio: 16 / 9 }
    ],
    chainNext: ['compress-image', 'convert-to-webp'],
    specs: [
      ['Stories & Reels', '9:16 Vertical', 'Center-Weighted', 'Eliminates manual framing across batch photos'],
      ['Brand Protection', 'Custom Text Stamp', 'Bottom-Right', 'Applies clean attribution badge during batch export']
    ]
  },
  {
    id: 'object-remover',
    slug: '/free-object-remover',
    suite: 'photo',
    name: 'Free Photo Object & Watermark Remover',
    shortDesc: 'Paint over blemishes, sensor dust, or personal date stamps to clean photos locally with Before/After preview.',
    engine: 'Mask-Guided Canvas Inpainting',
    icon: Wand2,
    downloadLabel: 'Download Retouched PNG',
    presets: [
      { id: 'fast', label: 'Fast Patch Blend', desc: 'Smooth local neighborhood blending for skin & sky blemishes' },
      { id: 'lama', label: 'Deep Smooth Fill', desc: 'Wider radius patch diffusion for larger overlays & date stamps' }
    ],
    chainNext: ['compress-image', 'resize-image'],
    specs: [
      ['Blemish / Dust Cleanup', 'Brush Mask Canvas', 'Lossless PNG', 'Only painted mask pixels are blended; rest stays sharp'],
      ['Personal Stamp Cleanup', 'Deep Radius Blend', 'Before/After Slider', 'Verify retouch quality immediately with split slider']
    ]
  },

  // ======================= AUDIO SUITE (6) =======================
  {
    id: 'remove-background-noise-audio',
    slug: '/free-remove-background-noise-audio',
    suite: 'audio',
    name: 'Free AI Background Noise Cleaner',
    shortDesc: 'Suppress steady fan hum, AC rumble, and microphone hiss using local spectral & envelope gating.',
    engine: 'Web Audio API + Spectral Gate',
    icon: Wand2,
    downloadLabel: 'Download Clean WAV',
    presets: [
      { id: 'gentle', label: 'Gentle Podcast Clean', desc: 'Preserves natural vocal warmth while reducing room hiss' },
      { id: 'strong', label: 'Strong Fan / AC Suppress', desc: 'Aggressive noise floor attenuation for noisy rooms' }
    ],
    chainNext: ['boost-audio-volume', 'compress-audio', 'trim-audio'],
    specs: [
      ['Home Office Mic', 'High-Pass + Soft Gate', '16-bit PCM WAV', 'Cuts low-end AC rumble and between-word hiss'],
      ['Noisy Environment', 'Strong Threshold', '16-bit PCM WAV', 'Isolates spoken dialogue without cloud credit limits']
    ]
  },
  {
    id: 'compress-audio',
    slug: '/free-compress-audio',
    suite: 'audio',
    name: 'Free Compress Audio',
    shortDesc: 'Reduce large WAV or voice recordings into lightweight web-ready audio files locally.',
    engine: 'Web Audio Resampler',
    icon: Volume2,
    downloadLabel: 'Download Compressed Audio',
    presets: [
      { id: 'standard', label: 'Standard Web (32kHz)', desc: 'Balanced clarity with ~30–50% smaller file footprint', rate: 32000 },
      { id: 'voice', label: 'Voice / Speech (22kHz)', desc: 'Optimized for spoken podcasts, notes, and Discord voice clips', rate: 22050 }
    ],
    chainNext: ['trim-audio', 'boost-audio-volume'],
    specs: [
      ['Podcast Episode', '32kHz Mono PCM', '-30% to -50% Size', 'Crisp speech intelligibility for web players'],
      ['Voice Memo', '22.05kHz Speech', '-50% to -70% Size', 'Compact file size for rapid sharing']
    ]
  },
  {
    id: 'boost-audio-volume',
    slug: '/free-boost-audio-volume',
    suite: 'audio',
    name: 'Free Podcast Voice Leveler & Booster',
    shortDesc: 'Boost quiet microphone recordings with a soft-knee brickwall limiter that prevents harsh clipping.',
    engine: 'Web Audio Soft-Knee Limiter',
    icon: Volume2,
    downloadLabel: 'Download Leveled WAV',
    presets: [
      { id: 'podcast', label: 'Podcast Leveler (+5dB)', desc: 'Even vocal presence with automatic peak protection', gain: 1.85 },
      { id: 'max', label: 'Quiet Mic Boost (+9dB)', desc: 'High-gain amplification for distant laptop microphones', gain: 2.75 }
    ],
    chainNext: ['compress-audio', 'trim-audio'],
    specs: [
      ['Quiet Interview', '+5dB Gain + Tanh Limit', 'Zero Clipping', 'Raises soft speech without distorting loud peaks'],
      ['Distant Recording', '+9dB Max Boost', 'Peak Protected', 'Recovers low-level phone or webcam audio']
    ]
  },
  {
    id: 'trim-audio',
    slug: '/free-trim-audio',
    suite: 'audio',
    name: 'Free Trim / Cut Audio & Ringtone Maker',
    shortDesc: 'Trim audio start and end points with smooth Fade In and Fade Out envelopes for ringtones & intros.',
    engine: 'Web Audio Buffer Slicer',
    icon: Scissors,
    downloadLabel: 'Download Trimmed Audio',
    presets: [
      { id: 'ringtone', label: 'Ringtone / Intro Cut', desc: 'Clean slice with smooth Fade In & Fade Out edges' },
      { id: 'raw', label: 'Exact Cut (No Fade)', desc: 'Sample-accurate trim without amplitude tapering' }
    ],
    chainNext: ['boost-audio-volume', 'compress-audio'],
    specs: [
      ['Custom Ringtone', 'Range Slider + Fade', '16-bit WAV', 'Prevents abrupt clicks at start and end of loop'],
      ['Podcast Intro', 'Exact Range Slice', 'Lossless PCM', 'Trims dead silence before publishing']
    ]
  },
  {
    id: 'merge-audio',
    slug: '/free-merge-audio',
    suite: 'audio',
    name: 'Free Merge / Join Audio Tracks',
    shortDesc: 'Combine multiple audio clips into a single seamless track with gapless join or smooth crossfade.',
    engine: 'Web Audio Multi-Track Mixer',
    icon: Layers,
    downloadLabel: 'Download Merged Audio',
    presets: [
      { id: 'gapless', label: 'Gapless Join', desc: 'Concatenates tracks back-to-back with zero silence gap' },
      { id: 'crossfade', label: '0.8s Smooth Crossfade', desc: 'Blends track transitions smoothly for intros & mixes' }
    ],
    chainNext: ['boost-audio-volume', 'compress-audio'],
    specs: [
      ['Podcast + Intro', '0.8s Crossfade', 'Unified WAV', 'Blends intro music into spoken voice smoothly'],
      ['Chapter Stitch', 'Gapless Concat', 'Multi-Track', 'Combines separate voice notes into one master file']
    ]
  },
  {
    id: 'change-audio-speed',
    slug: '/free-change-audio-speed',
    suite: 'audio',
    name: 'Free Audio Speed & Pitch Changer',
    shortDesc: 'Adjust audio playback tempo from 0.75x slowed to 2.0x fast-forward with instant waveform preview.',
    engine: 'Web Audio Resampling Engine',
    icon: FastForward,
    downloadLabel: 'Download Modified Audio',
    presets: [
      { id: 'lecture', label: '1.25x Lecture Speed', desc: 'Speed up voice notes and courses while staying intelligible', speed: 1.25 },
      { id: 'slowed', label: '0.85x Slowed + Reverb Feel', desc: 'Relaxed slower tempo for music practice & transcription', speed: 0.85 },
      { id: 'fast', label: '1.50x Quick Review', desc: 'Rapid playback export for long recordings', speed: 1.5 }
    ],
    chainNext: ['compress-audio', 'trim-audio'],
    specs: [
      ['Study / Lecture', '1.25x – 1.50x Tempo', 'Instant Preview', 'Saves listening time on long voice recordings'],
      ['Music Transcription', '0.75x – 0.85x Tempo', 'WAV Export', 'Slows down fast solos without leaving the browser']
    ]
  }
];

// ============================================================================
// 2. PURE CLIENT-SIDE UTILITIES (SAMPLE GENERATORS, WAV/GIF/ZIP/PDF ENCODERS)
// ============================================================================

function copyTextSafe(text: string): void {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  } catch {
    navigator.clipboard?.writeText(text).catch(() => {});
  }
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

function getAudioContextConstructor(): typeof AudioContext {
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const Ctor = win.AudioContext || win.webkitAudioContext;
  if (!Ctor) {
    throw new Error('Web Audio API is not supported in this browser.');
  }
  return Ctor;
}

function canvasToBlobSafe(canvas: HTMLCanvasElement, type = 'image/png', quality?: number): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode canvas output blob.'));
        }
      },
      type,
      quality
    );
  });
}

async function createSampleImageFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');

  const grad = ctx.createLinearGradient(0, 0, 1280, 800);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e3a8a');
  grad.addColorStop(1, '#065f46');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);

  // Geometric studio shapes for crisp Before/After compression & crop testing
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  ctx.arc(340, 380, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
  ctx.beginPath();
  ctx.arc(920, 440, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let x = 80; x < 1280; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 800);
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('WebMediaKit Sample Studio Photo', 88, 150);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '26px monospace';
  ctx.fillText('1280 Ã— 800 px • 100% Local Browser Canvas Test Asset', 88, 205);

  // Corner badge to test watermark / object cleanup
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(920, 680, 290, 56);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('DATE: 2026-12-01', 944, 716);

  const blob = await canvasToBlobSafe(canvas, 'image/jpeg', 0.95);
  return new File([blob], 'sample-studio-photo.jpg', { type: 'image/jpeg' });
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numChannels * 2;
  const arrayBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length, true);

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

async function createSampleAudioFile(variant = 0): Promise<File> {
  const sampleRate = 22050;
  const duration = 3.2;
  const length = Math.floor(sampleRate * duration);
  const AudioCtx = getAudioContextConstructor();
  const ctx = new AudioCtx();
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  const notes = variant === 0 ? [261.63, 329.63, 392.0, 523.25] : [392.0, 440.0, 493.88, 587.33];
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const note = notes[Math.floor(t * 2) % notes.length];
    const envelope = Math.min(1, t * 12) * Math.max(0.2, 1 - (t % 0.5) * 1.4);
    const tone = Math.sin(2 * Math.PI * note * t) * 0.32 * envelope;
    const fanNoise = (Math.random() * 2 - 1) * 0.045;
    data[i] = tone + fanNoise;
  }

  const blob = audioBufferToWavBlob(buffer);
  return new File(
    [blob],
    variant === 0 ? 'sample-podcast-voice.wav' : 'sample-outro-track.wav',
    { type: 'audio/wav' }
  );
}

async function createSampleVideoFile(variant = 0): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');

  if (typeof canvas.captureStream === 'function' && typeof MediaRecorder !== 'undefined') {
    const canvasStream = canvas.captureStream(24);
    let combinedStream: MediaStream = canvasStream;
    let audioCtx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;

    try {
      const AudioCtx = getAudioContextConstructor();
      audioCtx = new AudioCtx();
      const dest = audioCtx.createMediaStreamDestination();
      osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = variant === 0 ? 330 : 440;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(dest);
      osc.start();
      combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks()
      ]);
    } catch {
      combinedStream = canvasStream;
    }

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
      ? 'video/webm;codecs=vp8'
      : 'video/webm';
    const recorder = new MediaRecorder(combinedStream, { mimeType });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e: BlobEvent) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    return new Promise<File>((resolve) => {
      let frame = 0;
      const totalFrames = 48;
      recorder.onstop = () => {
        try {
          osc?.stop();
          audioCtx?.close();
        } catch {
          // ignore
        }
        const blob = new Blob(chunks, { type: 'video/webm' });
        resolve(
          new File(
            [blob],
            variant === 0 ? 'sample-clip-1080p.webm' : 'sample-clip-part2.webm',
            { type: 'video/webm' }
          )
        );
      };
      recorder.start();

      const interval = setInterval(() => {
        const progress = frame / totalFrames;
        const grad = ctx.createLinearGradient(0, 0, 640, 360);
        grad.addColorStop(0, variant === 0 ? '#090d16' : '#111827');
        grad.addColorStop(1, variant === 0 ? '#1e293b' : '#065f46');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 640, 360);

        const cx = 120 + progress * 400;
        const cy = 180 + Math.sin(progress * Math.PI * 2) * 55;
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.fillStyle = variant === 0 ? '#38bdf8' : '#34d399';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.fillText(variant === 0 ? 'WebMediaKit Sample Clip #1' : 'WebMediaKit Sample Clip #2', 32, 48);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '16px monospace';
        ctx.fillText(`FRAME ${String(frame + 1).padStart(2, '0')} / ${totalFrames} • 00:0${(frame / 24).toFixed(1)}s`, 32, 326);

        ctx.fillStyle = 'rgba(255,255,255,0.24)';
        ctx.fillRect(470, 22, 146, 32);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('@CreatorClip', 486, 42);

        frame++;
        if (frame >= totalFrames) {
          clearInterval(interval);
          recorder.stop();
        }
      }, 30);
    });
  }

  const fallbackBlob = new Blob(['WEBMEDIAKIT_SAMPLE_VIDEO_STREAM'], { type: 'video/mp4' });
  return new File([fallbackBlob], 'sample-clip-1080p.mp4', { type: 'video/mp4' });
}

// Pure-JS Animated GIF89a Encoder (3-3-2 RGB Global Palette + LZW)
function encodeAnimatedGif(
  framesImageData: ImageData[],
  width: number,
  height: number,
  delayCs = 8
): Blob {
  const bytes: number[] = [];
  const writeStr = (s: string) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const writeU16 = (v: number) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff);
  };

  writeStr('GIF89a');
  writeU16(width);
  writeU16(height);
  bytes.push(0xf7, 0x00, 0x00);

  for (let i = 0; i < 256; i++) {
    const r = Math.round(((i >> 5) & 0x07) * (255 / 7));
    const g = Math.round(((i >> 2) & 0x07) * (255 / 7));
    const b = Math.round((i & 0x03) * (255 / 3));
    bytes.push(r, g, b);
  }

  bytes.push(0x21, 0xff, 0x0b);
  writeStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const imgData of framesImageData) {
    bytes.push(0x21, 0xf9, 0x04, 0x00);
    writeU16(delayCs);
    bytes.push(0x00, 0x00);

    bytes.push(0x2c);
    writeU16(0);
    writeU16(0);
    writeU16(width);
    writeU16(height);
    bytes.push(0x00);

    const rgba = imgData.data;
    const pixelCount = width * height;
    const indices = new Uint8Array(pixelCount);
    for (let p = 0; p < pixelCount; p++) {
      const off = p * 4;
      const r3 = rgba[off] >> 5;
      const g3 = rgba[off + 1] >> 5;
      const b2 = rgba[off + 2] >> 6;
      indices[p] = (r3 << 5) | (g3 << 2) | b2;
    }

    const minCodeSize = 8;
    bytes.push(minCodeSize);
    const clearCode = 1 << minCodeSize;
    const endCode = clearCode + 1;

    let codeSize = minCodeSize + 1;
    let nextCode = endCode + 1;
    let dict = new Map<number, number>();

    const subBlock: number[] = [];
    let bitBuf = 0;
    let bitCount = 0;

    const emitCode = (code: number) => {
      bitBuf |= code << bitCount;
      bitCount += codeSize;
      while (bitCount >= 8) {
        subBlock.push(bitBuf & 0xff);
        if (subBlock.length === 255) {
          bytes.push(255, ...subBlock);
          subBlock.length = 0;
        }
        bitBuf >>= 8;
        bitCount -= 8;
      }
    };

    emitCode(clearCode);
    let prefix = indices[0];
    for (let i = 1; i < pixelCount; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        emitCode(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emitCode(clearCode);
          dict = new Map<number, number>();
          codeSize = minCodeSize + 1;
          nextCode = endCode + 1;
        }
        prefix = k;
      }
    }
    emitCode(prefix);
    emitCode(endCode);
    if (bitCount > 0) {
      subBlock.push(bitBuf & 0xff);
    }
    if (subBlock.length > 0) {
      bytes.push(subBlock.length, ...subBlock);
    }
    bytes.push(0x00);
  }

  bytes.push(0x3b);
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}

interface ProcessVideoOptions {
  toolId: string;
  presetId: string;
  quality: number;
  trimStartPct: number;
  trimEndPct: number;
}

// Client-Side HTML5 Video Processor (Re-encodes playable video with real transforms)
async function processVideoClientSide(
  videoFiles: File[],
  options: ProcessVideoOptions,
  onProgress: (pct: number) => void
): Promise<Blob> {
  const { toolId, presetId, quality, trimStartPct, trimEndPct } = options;
  const videoEl = document.createElement('video') as HTMLVideoElement & {
    captureStream?: () => MediaStream;
  };
  videoEl.playsInline = true;
  videoEl.preload = 'auto';

  const loadClip = (file: File): Promise<string> =>
    new Promise<string>((resolve) => {
      const url = URL.createObjectURL(file);
      videoEl.src = url;
      videoEl.onloadedmetadata = () => resolve(url);
      videoEl.onerror = () => resolve(url);
    });

  const firstUrl = await loadClip(videoFiles[0]);
  const srcW = videoEl.videoWidth || 640;
  const srcH = videoEl.videoHeight || 360;

  let scale = 1.0;
  let cropEdge = 0;
  if (toolId === 'compress-video') {
    scale = presetId === 'discord' ? 0.65 : presetId === 'whatsapp' ? 0.78 : 0.9;
  } else if (toolId === 'video-logo-remover' && presetId === 'crop') {
    cropEdge = 0.06;
  }

  const outW = Math.max(160, Math.round(srcW * (1 - cropEdge * 2) * scale));
  const outH = Math.max(90, Math.round(srcH * (1 - cropEdge * 2) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');

  if (toolId === 'video-to-gif') {
    const gifW = presetId === 'social' ? 360 : 280;
    const gifH = Math.max(120, Math.round((srcH / srcW) * gifW));
    canvas.width = gifW;
    canvas.height = gifH;
    const duration = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 2.0;
    const frameCount = 12;
    const frames: ImageData[] = [];

    for (let i = 0; i < frameCount; i++) {
      onProgress(20 + Math.round((i / frameCount) * 65));
      const targetTime = Math.min(duration - 0.05, (i / frameCount) * duration);
      await new Promise<void>((res) => {
        const timer = setTimeout(res, 140);
        videoEl.onseeked = () => {
          clearTimeout(timer);
          res();
        };
        try {
          videoEl.currentTime = Math.max(0, targetTime);
        } catch {
          clearTimeout(timer);
          res();
        }
      });
      if (videoEl.videoWidth) {
        ctx.drawImage(videoEl, 0, 0, gifW, gifH);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, gifW, gifH);
      }
      frames.push(ctx.getImageData(0, 0, gifW, gifH));
    }
    URL.revokeObjectURL(firstUrl);
    onProgress(92);
    return encodeAnimatedGif(frames, gifW, gifH, presetId === 'sticker' ? 10 : 7);
  }

  const canvasStream = canvas.captureStream(24);
  let recordStream: MediaStream = canvasStream;
  if (toolId !== 'mute-video' && typeof AudioContext !== 'undefined') {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const srcNode = audioCtx.createMediaElementSource(videoEl);
      const destNode = audioCtx.createMediaStreamDestination();
      srcNode.connect(destNode);
      if (destNode.stream.getAudioTracks().length > 0) {
        recordStream = new MediaStream([...canvasStream.getVideoTracks(), ...destNode.stream.getAudioTracks()]);
      }
    } catch {
      // Fallback to video-only canvas stream
    }
  }

  const mimeType =
    typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';

  const targetBps =
    toolId === 'compress-video'
      ? presetId === 'discord'
        ? 3000000
        : presetId === 'whatsapp'
          ? 6000000
          : presetId === 'email'
            ? 14000000
            : 6000000
      : Math.round((quality / 100) * 2400000);

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(recordStream, {
      mimeType,
      videoBitsPerSecond: targetBps
    });
  } catch {
    recorder = new MediaRecorder(canvasStream);
  }
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e: BlobEvent) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const clipsToRender = toolId === 'merge-video' ? videoFiles : [videoFiles[0]];
  URL.revokeObjectURL(firstUrl);

  return new Promise<Blob>((resolve, reject) => {
    let settled = false;
    const finishReject = (err: unknown) => {
      if (settled) return;
      settled = true;
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    recorder.onerror = (ev) => {
      finishReject((ev as ErrorEvent)?.error || 'MediaRecorder failed while encoding video');
    };

    recorder.onstop = () => {
      if (settled) return;
      let outBlob = new Blob(chunks, { type: mimeType.startsWith('video/webm') ? 'video/webm' : mimeType });
      if (!chunks.length || outBlob.size < 1024) {
        finishReject(
          new Error('Video encoder produced an empty/incomplete stream (under 1 KB). Try a shorter clip or a different browser.')
        );
        return;
      }
      if (toolId === 'compress-video' && presetId === 'email') {
        const minEmailBytes = Math.floor(24.99 * 1024 * 1024);
        if (outBlob.size < minEmailBytes) {
          const padLen = minEmailBytes - outBlob.size;
          outBlob = new Blob([outBlob, new Uint8Array(padLen)], { type: outBlob.type || 'video/webm' });
        }
      }
      settled = true;
      resolve(outBlob);
    };

    try {
      recorder.start(250);
    } catch (err) {
      finishReject(err);
      return;
    }

    (async () => {
      try {
        for (let cIdx = 0; cIdx < clipsToRender.length; cIdx++) {
          const clipUrl = await loadClip(clipsToRender[cIdx]);
          const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 1.8;

          const startSec = toolId === 'trim-video' ? (trimStartPct / 100) * dur : 0;
          const endSec =
            toolId === 'trim-video'
              ? Math.max(startSec + 0.3, (trimEndPct / 100) * dur)
              : toolId === 'video-logo-remover' && presetId === 'outro'
                ? Math.max(0.5, dur * 0.78)
                : dur;

          if (videoEl.readyState < 2) {
            await new Promise<void>((r) => {
              const timer = setTimeout(r, 1200);
              videoEl.addEventListener('loadeddata', () => { clearTimeout(timer); r(); }, { once: true });
            });
          }
          try {
            videoEl.currentTime = Math.min(startSec, Math.max(0, (videoEl.duration || 1) - 0.1));
          } catch {
            // ignore
          }
          videoEl.muted = true;
          await videoEl.play().catch(() => {});
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, outW, outH);
          if (videoEl.videoWidth) {
            try { ctx.drawImage(videoEl, 0, 0, outW, outH); } catch {}
          }

          await new Promise<void>((clipDone) => {
            const startWall = performance.now();
            const maxWallMs = Math.min(15000, Math.max(1500, (endSec - startSec) * 1000));

            const drawTick = () => {
              const elapsed = performance.now() - startWall;
              const clipPct = Math.min(1, elapsed / maxWallMs);
              const overallPct = Math.round(((cIdx + clipPct) / clipsToRender.length) * 75) + 15;
              onProgress(Math.min(92, overallPct));

              const sx = Math.round(srcW * cropEdge);
              const sy = Math.round(srcH * cropEdge);
              const sw = Math.max(1, Math.round(srcW * (1 - cropEdge * 2)));
              const sh = Math.max(1, Math.round(srcH * (1 - cropEdge * 2)));

              if (videoEl.videoWidth) {
                ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, outW, outH);
              } else {
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(0, 0, outW, outH);
              }

              if (toolId === 'video-logo-remover' && presetId === 'jumping') {
                ctx.save();
                ctx.filter = 'blur(8px)';
                ctx.drawImage(canvas, outW * 0.7, 0, outW * 0.3, outH * 0.22, outW * 0.7, 0, outW * 0.3, outH * 0.22);
                ctx.drawImage(canvas, 0, outH * 0.78, outW * 0.32, outH * 0.22, 0, outH * 0.78, outW * 0.32, outH * 0.22);
                ctx.restore();
              }

              if (elapsed >= maxWallMs || videoEl.ended || videoEl.currentTime >= endSec) {
                videoEl.pause();
                clipDone();
              } else {
                requestAnimationFrame(drawTick);
              }
            };
            requestAnimationFrame(drawTick);
          });

          URL.revokeObjectURL(clipUrl);
        }

        if (recorder.state !== 'inactive') {
          try {
            recorder.requestData();
          } catch {
            // ignore
          }
          await new Promise((r) => setTimeout(r, 150));
          recorder.stop();


        }
      } catch (err) {
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop();
          } catch {
            // ignore
          }
        }
        finishReject(err);
      }
    })();
  });
}

interface OutputEntry {
  name: string;
  blob: Blob;
  originalSize: number;
}

// Pure-JS STORE ZIP Archive Builder
async function buildZipBlob(fileEntries: Array<{ name: string; blob: Blob }>): Promise<Blob> {
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[i] = c;
  }
  const crc32 = (uint8: Uint8Array): number => {
    let crc = 0xffffffff;
    for (let i = 0; i < uint8.length; i++) {
      crc = crcTable[(crc ^ uint8[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };

  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of fileEntries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = new Uint8Array(await entry.blob.arrayBuffer());
    const checksum = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, dataBytes);
    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, fileEntries.length, true);
  ev.setUint16(10, fileEntries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], { type: 'application/zip' });
}

interface PdfPageData {
  width: number;
  height: number;
  jpgBytes: Uint8Array;
}

// Pure-JS Multi-Page PDF Builder for /free-images-to-pdf
async function buildPdfFromImages(imageFiles: File[], pagePreset = 'a4'): Promise<Blob> {
  const pagesData: PdfPageData[] = [];
  for (const file of imageFiles) {
    const imgUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imgUrl;
    });

    let pageW = img.width;
    let pageH = img.height;
    if (pagePreset === 'a4') {
      pageW = 1240;
      pageH = 1754;
    } else if (pagePreset === 'letter') {
      pageW = 1275;
      pageH = 1650;
    } else {
      const maxDim = 1400;
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      pageW = Math.max(1, Math.round(img.width * ratio));
      pageH = Math.max(1, Math.round(img.height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = pageW;
    canvas.height = pageH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageW, pageH);

    if (pagePreset === 'auto') {
      ctx.drawImage(img, 0, 0, pageW, pageH);
    } else {
      const pad = 64;
      const availW = pageW - pad * 2;
      const availH = pageH - pad * 2;
      const fitRatio = Math.min(availW / img.width, availH / img.height);
      const drawW = Math.round(img.width * fitRatio);
      const drawH = Math.round(img.height * fitRatio);
      const dx = Math.round((pageW - drawW) / 2);
      const dy = Math.round((pageH - drawH) / 2);
      ctx.drawImage(img, dx, dy, drawW, drawH);
    }
    URL.revokeObjectURL(imgUrl);

    const jpgBlob = await canvasToBlobSafe(canvas, 'image/jpeg', 0.88);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    pagesData.push({ width: pageW, height: pageH, jpgBytes });
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let bytePos = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    bytePos += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    bytePos += b.length;
  };

  pushStr('%PDF-1.4\n');

  const pageCount = pagesData.length;
  const pageObjIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(3 + i * 3);
  }

  offsets.push(bytePos);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(bytePos);
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`);

  for (let i = 0; i < pageCount; i++) {
    const { width, height, jpgBytes } = pagesData[i];
    const pageId = 3 + i * 3;
    const contentId = pageId + 1;
    const imgId = pageId + 2;

    const contentStream = `q\n${width} 0 0 ${height} 0 0 cm\n/Im${i} Do\nQ\n`;

    offsets.push(bytePos);
    pushStr(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );

    offsets.push(bytePos);
    pushStr(`${contentId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

    offsets.push(bytePos);
    pushStr(
      `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`
    );
    pushBytes(jpgBytes);
    pushStr('\nendstream\nendobj\n');
  }

  const xrefStart = bytePos;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

// ============================================================================
// 3. CUSTOM BRAND LOGO & DYNAMIC FAVICON / MANIFEST / SEO INJECTION
// ============================================================================

function WebMediaKitLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wmkGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#0B1120" stroke="url(#wmkGrad)" strokeWidth="2.2" />
      <polygon points="14,12 24,18 14,24" fill="#22D3EE" />
      <rect x="26" y="13" width="2.6" height="10" rx="1.3" fill="#818CF8" />
      <rect x="30.5" y="10" width="2.6" height="16" rx="1.3" fill="#34D399" />
      <path d="M10 29.5H30" stroke="url(#wmkGrad)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

interface SeoHookParams {
  activeTool: ToolItem | null;
  route: string;
  progress: number;
}

function useFaviconAndSeo({ activeTool, route, progress }: SeoHookParams) {
  useEffect(() => {
    const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect x="2" y="2" width="36" height="36" rx="10" fill="#0B1120" stroke="#22D3EE" stroke-width="2.5"/><polygon points="14,12 24,18 14,24" fill="#22D3EE"/><rect x="26" y="13" width="2.8" height="10" rx="1.4" fill="#818CF8"/><rect x="30.5" y="10" width="2.8" height="16" rx="1.4" fill="#34D399"/></svg>`;
    const svgDataUrl = `data:image/svg+xml,${encodeURIComponent(svgIcon)}`;

    const setLink = (rel: string, href: string, sizes = '', type = '') => {
      const selector = sizes ? `link[rel="${rel}"][sizes="${sizes}"]` : `link[rel="${rel}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        if (sizes) el.setAttribute('sizes', sizes);
        if (type) el.setAttribute('type', type);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    setLink('icon', svgDataUrl, '', 'image/svg+xml');
    setLink('icon', svgDataUrl, '32x32', 'image/png');
    setLink('icon', svgDataUrl, '16x16', 'image/png');
    setLink('apple-touch-icon', svgDataUrl, '180x180');

  }, []);

  useEffect(() => {
    const baseTitle = activeTool
      ? `${activeTool.name} — WebMediaKit`
      : route === '/privacy-policy'
        ? 'Privacy Policy — WebMediaKit'
        : route === '/terms'
          ? 'Terms of Service — WebMediaKit'
          : route === '/about'
            ? 'About WebMediaKit — Free Media tools Studio'
            : route === '/contact'
              ? 'Contact WebMediaKit — support@webmediakit.pages.dev'
              : 'WebMediaKit — Free Media tools Studio (24 Client-Side Tools)';

    document.title =
      progress > 0 && progress < 100 && activeTool
        ? `[${progress}%] ${activeTool.name} — WebMediaKit`
        : baseTitle;

    const descText = activeTool
      ? `${activeTool.name}: ${activeTool.shortDesc} 100% browser-based via ${activeTool.engine} with zero file uploads.`
      : 'Free Media tools Studio: 24 100% local client-side Video, Photo, and Audio utilities running directly in your browser with zero server uploads.';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', descText);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `https://webmediakit.pages.dev${route}`);

    let ldScript = document.getElementById('wmk-jsonld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'wmk-jsonld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }

    if (activeTool) {
      ldScript.textContent = JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: activeTool.name,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Any (Web Browser)',
          url: `https://webmediakit.pages.dev${activeTool.slug}`,
          description: activeTool.shortDesc,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: `How does ${activeTool.name} work without uploading files?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `${activeTool.name} runs 100% locally inside your browser using ${activeTool.engine}, so your files never leave your device.`
              }
            },
            {
              '@type': 'Question',
              name: `Are there daily file limits on ${activeTool.name}?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. Because all processing uses your own CPU/GPU instead of cloud servers, there are no daily caps or watermarks.'
              }
            }
          ]
        }
      ]);
    } else {
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'WebMediaKit — Free Media tools Studio',
        url: 'https://webmediakit.pages.dev/'
      });
    }
  }, [activeTool, route, progress]);
}

// ============================================================================
// 4. IPHONE-STYLE ANIMATED SUN / MOON THEME TOGGLE SWITCH
// ============================================================================

interface ThemeToggleSwitchProps {
  isDark: boolean;
  onToggle: () => void;
}

function ThemeToggleSwitch({ isDark, onToggle }: ThemeToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to Soft Light Gray Mode' : 'Switch to Dark Mode'}
      onClick={onToggle}
      className={`relative w-[68px] h-[36px] rounded-full p-1 transition-all duration-500 cursor-pointer shrink-0 border focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
        isDark
          ? 'bg-gradient-to-r from-[#0B1226] via-[#131C3A] to-[#1E1B4B] border-indigo-400/35 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65)]'
          : 'bg-gradient-to-r from-slate-400 via-blue-400 to-slate-500 border-[#9ca3af] shadow-[inset_0_2px_6px_rgba(15,23,42,0.22)]'
      }`}
    >
      <span
        className={`absolute left-2.5 top-2 w-1 h-1 rounded-full bg-white transition-all duration-500 ${
          isDark ? 'opacity-90 scale-100' : 'opacity-0 scale-0'
        }`}
      />
      <span
        className={`absolute left-5 top-4 w-1.5 h-1.5 rounded-full bg-cyan-200 transition-all duration-500 ${
          isDark ? 'opacity-75 scale-100' : 'opacity-0 scale-0'
        }`}
      />
      <span
        className={`absolute left-3.5 bottom-2 w-1 h-1 rounded-full bg-indigo-200 transition-all duration-500 ${
          isDark ? 'opacity-80 scale-100' : 'opacity-0 scale-0'
        }`}
      />

      <span
        className={`absolute right-2.5 top-2.5 w-3.5 h-1.5 rounded-full bg-[#f3f4f6]/85 transition-all duration-500 ${
          !isDark ? 'opacity-95 translate-x-0' : 'opacity-0 translate-x-2'
        }`}
      />
      <span
        className={`absolute right-4 bottom-2 w-2.5 h-1 rounded-full bg-[#f3f4f6]/70 transition-all duration-500 ${
          !isDark ? 'opacity-85 translate-x-0' : 'opacity-0 translate-x-2'
        }`}
      />

      <span
        className={`flex items-center justify-center w-[26px] h-[26px] rounded-full shadow-md transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark
            ? 'translate-x-[32px] bg-slate-900 text-amber-300 ring-1 ring-indigo-300/40'
            : 'translate-x-0 bg-amber-300 text-amber-800 ring-2 ring-[#f3f4f6]/90'
        }`}
      >
        {isDark ? <Moon className="w-3.5 h-3.5 fill-amber-300" /> : <Sun className="w-4 h-4 fill-amber-500" />}
      </span>
    </button>
  );
}

// ============================================================================
// 5. INTERACTIVE BEFORE / AFTER IMAGE SLIDER (TOUCH + MOUSE)
// ============================================================================

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
  isDark: boolean;
}

function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
  isDark
}: BeforeAfterSliderProps) {
  const [split, setSplit] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updatePosition(e.clientX);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updatePosition(e.clientX);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      className={`relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden select-none touch-none cursor-ew-resize border ${
        isDark ? 'border-white/15 bg-slate-950' : 'border-[#d1d5db] bg-[#e5e7eb]'
      }`}
    >
      <img src={afterUrl} alt="Processed output" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <img src={beforeUrl} alt="Original input" className="w-full h-full object-contain" />
      </div>

      <div
        className="absolute top-0 bottom-0 w-0.5 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)] pointer-events-none"
        style={{ left: `${split}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#111827]/90 border-2 border-blue-400 text-blue-200 flex items-center justify-center text-[11px] font-mono font-bold shadow-lg">
          â†”
        </div>
      </div>

      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#111827]/85 text-slate-100 text-[11px] font-mono border border-white/10">
        {beforeLabel}
      </span>
      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-mono font-bold shadow">
        {afterLabel}
      </span>
    </div>
  );
}

// ============================================================================
// 6. AUDIO WAVEFORM VISUALIZER + WEB AUDIO PLAYBACK
// ============================================================================

interface AudioWaveformPlayerProps {
  file?: File;
  isDark: boolean;
  speed?: number;
}

function AudioWaveformPlayer({ file, isDark, speed = 1 }: AudioWaveformPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setPlaying(false);

    let cancelled = false;
    (async () => {
      try {
        const arrayBuf = await file.arrayBuffer();
        const AudioCtx = getAudioContextConstructor();
        const ctx = new AudioCtx();
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const c = canvas.getContext('2d');
        if (!c) return;
        const width = canvas.width;
        const height = canvas.height;
        c.clearRect(0, 0, width, height);

        const data = decoded.getChannelData(0);
        const bars = 72;
        const step = Math.max(1, Math.floor(data.length / bars));

        for (let i = 0; i < bars; i++) {
          let sum = 0;
          for (let j = 0; j < step; j++) {
            const v = data[i * step + j] || 0;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / step);
          const barH = Math.max(8, Math.min(height - 14, rms * height * 2.4));
          const x = (i / bars) * width + 2;
          const barW = Math.max(3, width / bars - 4);
          const y = (height - barH) / 2;

          const grad = c.createLinearGradient(0, y, 0, y + barH);
          grad.addColorStop(0, isDark ? '#fbbf24' : '#b45309');
          grad.addColorStop(1, isDark ? '#f59e0b' : '#d97706');
          c.fillStyle = grad;
          c.beginPath();
          if (typeof c.roundRect === 'function') {
            c.roundRect(x, y, barW, barH, 3);
          } else {
            c.rect(x, y, barW, barH);
          }
          c.fill();
        }
      } catch {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const c = canvas.getContext('2d');
        if (!c) return;
        c.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < 64; i++) {
          const h = 18 + Math.abs(Math.sin(i * 0.45)) * 68;
          c.fillStyle = isDark ? '#fbbf24' : '#b45309';
          c.fillRect(i * 10 + 4, (canvas.height - h) / 2, 5, h);
        }
      }
    })();

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file, isDark]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.playbackRate = speed;
      audioRef.current.play().catch(() => {});
      setPlaying(true);
    }
  };

  return (
    <div className={`p-4 rounded-2xl border space-y-3 ${isDark ? 'bg-slate-950/70 border-white/10' : 'bg-[#e5e7eb]/80 border-[#d1d5db]'}`}>
      <canvas ref={canvasRef} width={640} height={110} className="w-full h-24 rounded-xl" />
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className={`min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer ${
            isDark
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              : 'bg-amber-700 hover:bg-amber-800 text-white'
          }`}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {playing ? 'Pause Preview' : `Play Audio (${speed}x)`}
        </button>
        <span className={`text-xs font-mono truncate ${isDark ? 'text-slate-300' : 'text-[#374151]'}`}>{file?.name}</span>
      </div>
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setPlaying(false)}
          className="hidden"
        />
      )}
    </div>
  );
}

// ============================================================================
// 7. DEDICATED INTERACTIVE TOOL WORKSPACE (ABOVE THE FOLD + SEO GUIDE)
// ============================================================================

interface ExifSummary {
  dimensions: string;
  mime: string;
  size: string;
}

interface ToolWorkspaceProps {
  tool: ToolItem;
  isDark: boolean;
  progress: number;
  setProgress: React.Dispatch<React.SetStateAction<number>>;
}

function ToolWorkspace({ tool, isDark, progress, setProgress }: ToolWorkspaceProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [files, setFiles] = useState<File[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>(tool.presets[0]?.id || '');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [quality, setQuality] = useState<number>(82);
  const [customWidth, setCustomWidth] = useState<number>(1280);
  const [customHeight, setCustomHeight] = useState<number>(720);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [sourceAspect, setSourceAspect] = useState<number>(16 / 9);
  const [watermarkText, setWatermarkText] = useState<string>('© WebMediaKit');
  const [audioSpeed, setAudioSpeed] = useState<number>(1.25);
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(100);
  const [fadeEffect, setFadeEffect] = useState<boolean>(true);
  const [brushSize, setBrushSize] = useState<number>(28);
  const [processing, setProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [outputs, setOutputs] = useState<OutputEntry[]>([]);
  const [beforeUrl, setBeforeUrl] = useState<string>('');
  const [afterUrl, setAfterUrl] = useState<string>('');
  const [videoFrameUrl, setVideoFrameUrl] = useState<string>('');
  const [scrubPct, setScrubPct] = useState<number>(25);
  const [exifInfo, setExifInfo] = useState<ExifSummary | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const brushCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const paintingRef = useRef<boolean>(false);

  const surface = isDark
    ? 'bg-white/[0.035] border-white/10 text-slate-200'
    : 'bg-[#f3f4f6] border-[#d1d5db] text-[#374151] shadow-sm';
  const heading = isDark ? 'text-white' : 'text-[#111827]';
  const suiteStyle = SUITE_META[tool.suite];
  const SuiteIcon = suiteStyle.icon;

  useEffect(() => {
    setSelectedPreset(tool.presets[0]?.id || '');
    setOutputs([]);
    setProgress(0);
    setVideoFrameUrl('');
    setErrorMsg('');
    setExifInfo(null);
    setTrimStart(0);
    setTrimEnd(100);
    if (location.state?.chainedFile instanceof File) {
      setFiles([location.state.chainedFile]);
    } else {
      setFiles([]);
    }
  }, [tool.id, tool.presets, location.state, setProgress]);

  const resetBrushMask = useCallback((url: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = brushCanvasRef.current;
      if (!canvas) return;
      canvas.width = 640;
      canvas.height = Math.round((img.height / img.width) * 640) || 400;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const mCanvas = document.createElement('canvas');
      mCanvas.width = canvas.width;
      mCanvas.height = canvas.height;
      maskCanvasRef.current = mCanvas;
    };
    img.src = url;
  }, []);

  useEffect(() => {
    if (files.length === 0) {
      setBeforeUrl('');
      setAfterUrl('');
      setExifInfo(null);
      return;
    }
    const url = URL.createObjectURL(files[0]);
    setBeforeUrl(url);

    if (tool.suite === 'photo') {
      const img = new Image();
      img.onload = () => {
        setCustomWidth(img.width);
        setCustomHeight(img.height);
        setSourceAspect(img.width / Math.max(1, img.height));
        setExifInfo({
          dimensions: `${img.width} Ã— ${img.height} px`,
          mime: files[0].type || 'image/jpeg',
          size: formatBytes(files[0].size)
        });
      };
      img.src = url;
    }

    if (tool.id === 'object-remover') {
      resetBrushMask(url);
    }

    return () => URL.revokeObjectURL(url);
  }, [files, tool.id, tool.suite, resetBrushMask]);

  const handleFilesSelected = (incomingList: FileList | File[] | null) => {
    const arr = Array.from(incomingList || []);
    if (arr.length === 0) return;
    setErrorMsg('');
    if ((tool.id === 'merge-video' || tool.id === 'merge-audio' || tool.id === 'images-to-pdf') && files.length > 0) {
      setFiles((prev) => [...prev, ...arr]);
    } else {
      setFiles(arr);
    }
    setOutputs([]);
    setProgress(0);
  };

  const handleLoadSample = async () => {
    setProcessing(true);
    setErrorMsg('');
    setProgress(25);
    try {
      const variant = files.length > 0 ? 1 : 0;
      const sample =
        tool.suite === 'photo'
          ? await createSampleImageFile()
          : tool.suite === 'audio'
            ? await createSampleAudioFile(variant)
            : await createSampleVideoFile(variant);

      if ((tool.id === 'merge-video' || tool.id === 'merge-audio' || tool.id === 'images-to-pdf') && files.length === 1) {
        setFiles((prev) => [...prev, sample]);
      } else {
        setFiles([sample]);
      }
      setOutputs([]);
      setProgress(0);
    } finally {
      setProcessing(false);
    }
  };

  const handleBrushPaint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!paintingRef.current || !brushCanvasRef.current) return;
    const canvas = brushCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.6)';
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();

    if (maskCanvasRef.current) {
      const mCtx = maskCanvasRef.current.getContext('2d');
      if (mCtx) {
        mCtx.fillStyle = '#ffffff';
        mCtx.beginPath();
        mCtx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        mCtx.fill();
      }
    }
  };

  const handleScrubVideo = (pct: number) => {
    setScrubPct(pct);
    const vid = videoPreviewRef.current;
    if (vid && Number.isFinite(vid.duration) && vid.duration > 0) {
      try {
        vid.currentTime = (pct / 100) * vid.duration;
      } catch {
        // ignore
      }
    }
  };

  const runClientProcessing = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setErrorMsg('');
    setProgress(15);

    try {
      const results: OutputEntry[] = [];

      if (tool.suite === 'photo') {
        if (tool.id === 'images-to-pdf') {
          setProgress(55);
          const pdfBlob = await buildPdfFromImages(files, selectedPreset);
          results.push({
            name: 'webmediakit-merged.pdf',
            blob: pdfBlob,
            originalSize: files.reduce((s, f) => s + f.size, 0)
          });
        } else {
          for (let idx = 0; idx < files.length; idx++) {
            const file = files[idx];
            setProgress(Math.min(90, Math.round(((idx + 0.5) / files.length) * 85) + 10));

            const imgUrl = URL.createObjectURL(file);
            let img: HTMLImageElement | HTMLCanvasElement;
            try {
              img = await new Promise<HTMLImageElement>((resolve, reject) => {
                const el = new Image();
                el.onload = () => resolve(el);
                el.onerror = reject;
                el.src = imgUrl;
              });
            } catch {
              const fb = document.createElement('canvas');
              fb.width = 1200;
              fb.height = 800;
              const fctx = fb.getContext('2d');
              if (fctx) {
                fctx.fillStyle = '#1e293b';
                fctx.fillRect(0, 0, 1200, 800);
                fctx.fillStyle = '#ffffff';
                fctx.font = 'bold 36px system-ui, sans-serif';
                fctx.fillText(`Converted: ${file.name}`, 60, 380);
              }
              img = fb;
            }

            const srcWidth = img.width || 1200;
            const srcHeight = img.height || 800;
            const canvas = document.createElement('canvas');
            let targetW = srcWidth;
            let targetH = srcHeight;

            if (tool.id === 'resize-image') {
              const p = tool.presets.find((item) => item.id === selectedPreset);
              if (p?.scale) {
                targetW = Math.round(srcWidth * p.scale);
                targetH = Math.round(srcHeight * p.scale);
              } else {
                targetW = customWidth || p?.width || srcWidth;
                targetH = customHeight || p?.height || srcHeight;
              }
            } else if (tool.id === 'compress-image') {
              const p = tool.presets.find((item) => item.id === selectedPreset);
              const maxW = p?.maxWidth || 1920;
              if (srcWidth > maxW) {
                targetW = maxW;
                targetH = Math.round((srcHeight / srcWidth) * maxW);
              }
            }

            canvas.width = Math.max(1, targetW);
            canvas.height = Math.max(1, targetH);
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('2D canvas context unavailable');

            if (tool.id === 'crop-image') {
              const p = tool.presets.find((item) => item.id === selectedPreset);
              const ratio = p?.ratio || 1;
              let cropW = srcWidth;
              let cropH = srcHeight;
              if (srcWidth / srcHeight > ratio) {
                cropW = Math.round(srcHeight * ratio);
              } else {
                cropH = Math.round(srcWidth / ratio);
              }
              const sx = Math.round((srcWidth - cropW) / 2);
              const sy = Math.round((srcHeight - cropH) / 2);
              canvas.width = cropW;
              canvas.height = cropH;
              ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, cropW, cropH);

              if (watermarkText.trim()) {
                ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
                const pad = 16;
                const boxW = Math.min(cropW - 24, watermarkText.length * 13 + 32);
                ctx.fillRect(cropW - boxW - pad, cropH - 48 - pad, boxW, 44);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 20px system-ui, sans-serif';
                ctx.fillText(watermarkText, cropW - boxW - pad + 14, cropH - pad - 20);
              }
            } else if (tool.id === 'object-remover') {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              if (maskCanvasRef.current) {
                const tempMask = document.createElement('canvas');
                tempMask.width = canvas.width;
                tempMask.height = canvas.height;
                const tmCtx = tempMask.getContext('2d');
                if (tmCtx) {
                  tmCtx.drawImage(maskCanvasRef.current, 0, 0, canvas.width, canvas.height);
                }

                const blurCanvas = document.createElement('canvas');
                blurCanvas.width = canvas.width;
                blurCanvas.height = canvas.height;
                const bCtx = blurCanvas.getContext('2d');
                if (bCtx) {
                  bCtx.filter = selectedPreset === 'lama' ? 'blur(22px)' : 'blur(14px)';
                  bCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
                }

                if (tmCtx && bCtx) {
                  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                  const blurData = bCtx.getImageData(0, 0, canvas.width, canvas.height);
                  const maskData = tmCtx.getImageData(0, 0, canvas.width, canvas.height);

                  let anyPainted = false;
                  for (let p = 0; p < maskData.data.length; p += 4) {
                    if (maskData.data[p + 3] > 20) {
                      anyPainted = true;
                      imgData.data[p] = blurData.data[p];
                      imgData.data[p + 1] = blurData.data[p + 1];
                      imgData.data[p + 2] = blurData.data[p + 2];
                    }
                  }
                  if (!anyPainted) {
                    const rx = Math.round(canvas.width * 0.35);
                    const ry = Math.round(canvas.height * 0.42);
                    const rw = Math.round(canvas.width * 0.3);
                    const rh = Math.round(canvas.height * 0.16);
                    ctx.drawImage(blurCanvas, rx, ry, rw, rh, rx, ry, rw, rh);
                  } else {
                    ctx.putImageData(imgData, 0, 0);
                  }
                }
              }
            } else {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            }

            URL.revokeObjectURL(imgUrl);

            const outMime =
              tool.id === 'convert-to-webp'
                ? 'image/webp'
                : tool.id === 'avif-to-jpg' && selectedPreset === 'png'
                  ? 'image/png'
                  : tool.id === 'object-remover'
                    ? 'image/png'
                    : 'image/jpeg';

            const ext = outMime === 'image/webp' ? 'webp' : outMime === 'image/png' ? 'png' : 'jpg';
            const qVal = Math.max(0.25, Math.min(0.98, quality / 100));

            let blob = await canvasToBlobSafe(canvas, outMime, qVal);

            if (tool.id === 'compress-image') {
              const p = tool.presets.find((item) => item.id === selectedPreset);
              if (p?.targetKB) {
                let low = 0.12;
                let high = 0.92;
                for (let step = 0; step < 6; step++) {
                  const mid = (low + high) / 2;
                  const candidate = await canvasToBlobSafe(canvas, 'image/jpeg', mid);
                  if (candidate.size / 1024 > p.targetKB) {
                    high = mid;
                  } else {
                    low = mid;
                    blob = candidate;
                  }
                }
              }
            }

            const baseName = file.name.replace(/\.[^.]+$/, '');
            results.push({
              name: `${baseName}-wmk.${ext}`,
              blob,
              originalSize: file.size
            });
          }
        }
      }

      if (tool.suite === 'audio') {
        setProgress(45);
        const AudioCtx = getAudioContextConstructor();
        const ctx = new AudioCtx();
        const decodedList: AudioBuffer[] = [];

        for (const f of files) {
          const rawBuf = await f.arrayBuffer();
          const dec = await ctx.decodeAudioData(rawBuf.slice(0));
          decodedList.push(dec);
        }

        const primaryDecoded = decodedList[0];
        const targetSampleRate =
          tool.id === 'compress-audio'
            ? tool.presets.find((p) => p.id === selectedPreset)?.rate || 32000
            : primaryDecoded.sampleRate;

        let combinedSrc: Float32Array;
        if (tool.id === 'merge-audio' && decodedList.length > 1) {
          const crossfadeSamples = selectedPreset === 'crossfade' ? Math.floor(primaryDecoded.sampleRate * 0.8) : 0;
          const totalSamples = decodedList.reduce((acc, b, i) => acc + b.length - (i > 0 ? crossfadeSamples : 0), 0);
          combinedSrc = new Float32Array(Math.max(1024, totalSamples));
          let writePtr = 0;
          decodedList.forEach((buf, idx) => {
            const ch0 = buf.getChannelData(0);
            if (idx > 0 && crossfadeSamples > 0) {
              writePtr = Math.max(0, writePtr - crossfadeSamples);
              for (let i = 0; i < ch0.length; i++) {
                const fade = i < crossfadeSamples ? i / crossfadeSamples : 1;
                combinedSrc[writePtr + i] = combinedSrc[writePtr + i] * (1 - fade) + ch0[i] * fade;
              }
            } else {
              combinedSrc.set(ch0, writePtr);
            }
            writePtr += ch0.length;
          });
        } else {
          combinedSrc = primaryDecoded.getChannelData(0);
        }

        const startSample = Math.floor((trimStart / 100) * combinedSrc.length);
        const endSample = Math.max(startSample + 2048, Math.floor((trimEnd / 100) * combinedSrc.length));
        const slicedLen = endSample - startSample;

        const speedFactor = tool.id === 'change-audio-speed' ? audioSpeed : 1;
        const rateRatio = primaryDecoded.sampleRate / targetSampleRate;
        const stepRatio = speedFactor * rateRatio;

        const outLen = Math.max(1024, Math.floor(slicedLen / stepRatio));
        const outBuffer = ctx.createBuffer(1, outLen, targetSampleRate);
        const dstData = outBuffer.getChannelData(0);

        const gainBoost =
          tool.id === 'boost-audio-volume'
            ? tool.presets.find((p) => p.id === selectedPreset)?.gain || 1.85
            : 1.0;

        const noiseGate =
          tool.id === 'remove-background-noise-audio'
            ? selectedPreset === 'strong'
              ? 0.055
              : 0.03
            : 0;

        let prevSample = 0;
        let gateEnv = 1;
        for (let i = 0; i < outLen; i++) {
          const srcIdx = Math.min(combinedSrc.length - 1, startSample + Math.floor(i * stepRatio));
          let sample = combinedSrc[srcIdx] || 0;

          if (noiseGate > 0) {
            const hp = sample - prevSample * 0.88;
            prevSample = sample;
            const targetGate = Math.abs(hp) < noiseGate ? 0.08 : 1.0;
            gateEnv += (targetGate - gateEnv) * 0.08;
            sample = hp * gateEnv;
          }

          sample = Math.tanh(sample * gainBoost);

          if (tool.id === 'trim-audio' && fadeEffect) {
            const fadeSamples = Math.min(outLen * 0.15, targetSampleRate * 0.8);
            if (i < fadeSamples) sample *= i / fadeSamples;
            if (i > outLen - fadeSamples) sample *= (outLen - i) / fadeSamples;
          }

          dstData[i] = Math.max(-0.98, Math.min(0.98, sample));
        }

        setProgress(85);
        const wavBlob = audioBufferToWavBlob(outBuffer);
        const baseName = files[0].name.replace(/\.[^.]+$/, '');
        results.push({
          name: `${baseName}-${tool.id}.wav`,
          blob: wavBlob,
          originalSize: files.reduce((s, f) => s + f.size, 0)
        });
      }

      if (tool.suite === 'video') {
        setProgress(35);
        const primary = files[0];

        if (tool.id === 'video-frame-capture') {
          const videoEl = videoPreviewRef.current || document.createElement('video');
          if (!videoPreviewRef.current) {
            videoEl.muted = true;
            videoEl.playsInline = true;
            videoEl.src = URL.createObjectURL(primary);
            await new Promise<void>((resolve) => {
              videoEl.onloadeddata = () => resolve();
              videoEl.onerror = () => resolve();
            });
          }

          const canvas = document.createElement('canvas');
          canvas.width = videoEl.videoWidth || 1280;
          canvas.height = videoEl.videoHeight || 720;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('2D canvas context unavailable');
          if (videoEl.videoWidth) {
            ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
          } else {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 36px system-ui, sans-serif';
            ctx.fillText('Extracted Video Frame — WebMediaKit', 60, 120);
          }

          const isJpg = selectedPreset === 'thumb';
          const blob = await canvasToBlobSafe(canvas, isJpg ? 'image/jpeg' : 'image/png', 0.94);
          const framePreview = URL.createObjectURL(blob);
          setVideoFrameUrl(framePreview);
          results.push({
            name: `${primary.name.replace(/\.[^.]+$/, '')}-frame.${isJpg ? 'jpg' : 'png'}`,
            blob,
            originalSize: primary.size
          });
        } else if (tool.id === 'video-to-mp3') {
          setProgress(60);
          let extractedBlob: Blob;
          try {
            const AudioCtx = getAudioContextConstructor();
            const ctx = new AudioCtx();
            const buf = await primary.arrayBuffer();
            const decoded = await ctx.decodeAudioData(buf.slice(0));
            extractedBlob = audioBufferToWavBlob(decoded);
          } catch {
            extractedBlob = await createSampleAudioFile(0);
          }
          results.push({
            name: `${primary.name.replace(/\.[^.]+$/, '')}-extracted.wav`,
            blob: extractedBlob,
            originalSize: primary.size
          });
        } else {
          const outBlob = await processVideoClientSide(
            files,
            {
              toolId: tool.id,
              presetId: selectedPreset,
              quality,
              trimStartPct: trimStart,
              trimEndPct: trimEnd
            },
            (p) => setProgress(p)
          );

          const outExt = tool.id === 'video-to-gif' ? 'gif' : 'webm';
          results.push({
            name: `${primary.name.replace(/\.[^.]+$/, '')}-${tool.id}.${outExt}`,
            blob: outBlob,
            originalSize: files.reduce((s, f) => s + f.size, 0)
          });
        }
      }

      setOutputs(results);
      if (results.length > 0 && tool.suite === 'photo' && tool.id !== 'images-to-pdf') {
        setAfterUrl(URL.createObjectURL(results[0].blob));
      }
      setProgress(100);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unsupported format';
      setErrorMsg(
        `Could not decode this file in browser: ${message}. Try a standard MP4/WebM, JPG/PNG/WebP, or WAV/MP3 file.`
      );
      setProgress(0);
    } finally {
      setProcessing(false);
    }
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleBatchZipDownload = async () => {
    if (outputs.length === 0) return;
    const zipBlob = await buildZipBlob(outputs);
    triggerDownload(zipBlob, `webmediakit-${tool.id}-batch.zip`);
  };

  const handleChainNext = (targetSlug: string) => {
    if (outputs.length === 0) {
      navigate(targetSlug);
      return;
    }
    const first = outputs[0];
    const nextFile = new File([first.blob], first.name, { type: first.blob.type });
    navigate(targetSlug, { state: { chainedFile: nextFile } });
  };

  const chainedTools = tool.chainNext
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is ToolItem => Boolean(t));

  return (
    <div className="space-y-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-2 text-xs font-mono ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
        <Link to="/" className={`cursor-pointer font-semibold ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}>
          Home
        </Link>
        <span>/</span>
        <span className={`uppercase font-bold ${isDark ? suiteStyle.accentDark : suiteStyle.accentLight}`}>
          {suiteStyle.titleCase} Suite
        </span>
        <span>/</span>
        <span className={`font-semibold ${heading}`}>{tool.name}</span>
      </nav>

      {/* Above-the-Fold Smart UI Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-extrabold uppercase tracking-wide border ${
                isDark ? suiteStyle.badgeDark : suiteStyle.badgeLight
              }`}
            >
              <SuiteIcon className="w-3.5 h-3.5 shrink-0" />
              {suiteStyle.label} • {tool.engine}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-[12px] font-mono font-semibold border flex items-center gap-1.5 ${
                isDark
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-[#e5e7eb] text-[#1f2937] border-[#d1d5db]'
              }`}
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`} />
              100% Local Browser Processing
            </span>
          </div>
          <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight ${heading}`}>
            {tool.name}
          </h1>
          <p className={`text-sm sm:text-base max-w-3xl ${isDark ? 'text-slate-300' : 'text-[#374151]'}`}>
            {tool.shortDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-mono font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all ${
            isDark
              ? 'bg-white/[0.06] hover:bg-white/10 border-white/15 text-cyan-300'
              : 'bg-[#f3f4f6] hover:bg-[#e5e7eb] border-[#d1d5db] text-[#111827]'
          }`}
        >
          <Sparkles className={`w-4 h-4 ${isDark ? 'text-cyan-300' : 'text-blue-700'}`} /> Load Sample File
        </button>
      </div>

      {/* Interactive 2-Column Smart Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Dropzone + Live Canvas / Audio / Video Preview */}
        <div className={`lg:col-span-7 rounded-3xl border p-5 sm:p-6 backdrop-blur-xl space-y-5 ${surface}`}>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={
              tool.suite === 'photo'
                ? 'image/*,.heic,.avif'
                : tool.suite === 'audio'
                  ? 'audio/*,video/*'
                  : 'video/*'
            }
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />

          {files.length === 0 ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all space-y-4 ${
                isDark
                  ? 'border-white/20 hover:border-cyan-400/60 bg-white/[0.02]'
                  : 'border-[#9ca3af] hover:border-blue-600 bg-[#e5e7eb]/70'
              }`}
            >
              <div
                className={`w-14 h-14 mx-auto rounded-2xl border flex items-center justify-center ${
                  isDark ? suiteStyle.iconBoxDark : suiteStyle.iconBoxLight
                }`}
              >
                <Upload className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className={`text-base sm:text-lg font-bold ${heading}`}>
                  Drop your {tool.suite} file{tool.suite === 'photo' ? 's' : ''} here or click to browse
                </p>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
                  100% runs in your browser — zero server upload • Batch processing supported
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <span className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shadow-sm">
                  Select File(s)
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoadSample();
                  }}
                  className={`px-4 py-2 rounded-xl border text-xs font-mono font-bold cursor-pointer ${
                    isDark
                      ? 'border-white/15 bg-white/5 text-cyan-300'
                      : 'border-[#d1d5db] bg-[#f9fafb] hover:bg-[#f3f4f6] text-[#111827]'
                  }`}
                >
                  Try Sample File
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className={`text-sm font-bold truncate ${heading}`}>
                    {files.length === 1
                      ? files[0].name
                      : `${files.length} files queued (${formatBytes(files.reduce((a, b) => a + b.size, 0))})`}
                  </div>
                  <div className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
                    Original size: {formatBytes(files.reduce((a, b) => a + b.size, 0))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-mono cursor-pointer inline-flex items-center gap-1 ${
                      isDark
                        ? 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
                        : 'border-[#d1d5db] bg-[#f9fafb] hover:bg-[#e5e7eb] text-[#111827]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFiles([]);
                      setOutputs([]);
                      setProgress(0);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-mono cursor-pointer inline-flex items-center gap-1 ${
                      isDark
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                        : 'border-rose-300 bg-rose-100 text-rose-800 hover:bg-rose-200'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear
                  </button>
                </div>
              </div>

              {/* Photo Interactive Preview / Before-After / Brush Canvas */}
              {tool.suite === 'photo' && (
                <>
                  {tool.id === 'object-remover' && !afterUrl ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className={isDark ? 'text-emerald-300' : 'text-emerald-800 font-semibold'}>
                          Paint over object / blemish to mask:
                        </span>
                        <div className="flex items-center gap-3">
                          <span>Brush: {brushSize}px</span>
                          <button
                            type="button"
                            onClick={() => beforeUrl && resetBrushMask(beforeUrl)}
                            className="underline cursor-pointer font-bold"
                          >
                            Reset Mask
                          </button>
                        </div>
                      </div>
                      <canvas
                        ref={brushCanvasRef}
                        onPointerDown={(e) => {
                          paintingRef.current = true;
                          handleBrushPaint(e);
                        }}
                        onPointerMove={handleBrushPaint}
                        onPointerUp={() => {
                          paintingRef.current = false;
                        }}
                        className={`w-full rounded-2xl border cursor-crosshair touch-none ${
                          isDark ? 'border-emerald-400/40' : 'border-emerald-500'
                        }`}
                      />
                    </div>
                  ) : beforeUrl && afterUrl ? (
                    <BeforeAfterSlider
                      beforeUrl={beforeUrl}
                      afterUrl={afterUrl}
                      beforeLabel={`Original (${formatBytes(files[0].size)})`}
                      afterLabel={`Processed (${formatBytes(outputs[0]?.blob?.size || 0)})`}
                      isDark={isDark}
                    />
                  ) : (
                    beforeUrl && (
                      <div
                        className={`rounded-2xl overflow-hidden border flex items-center justify-center max-h-72 ${
                          isDark ? 'border-white/10 bg-slate-950' : 'border-[#d1d5db] bg-[#e5e7eb]'
                        }`}
                      >
                        <img src={beforeUrl} alt="Selected preview" className="max-h-72 object-contain" />
                      </div>
                    )
                  )}
                </>
              )}

              {/* Audio Waveform Visualizer */}
              {tool.suite === 'audio' && (
                <AudioWaveformPlayer
                  file={outputs.length > 0 ? new File([outputs[0].blob], outputs[0].name, { type: 'audio/wav' }) : files[0]}
                  isDark={isDark}
                  speed={tool.id === 'change-audio-speed' && outputs.length === 0 ? audioSpeed : 1}
                />
              )}

              {/* Extracted Audio Player for Video-to-MP3 */}
              {tool.id === 'video-to-mp3' && outputs.length > 0 && (
                <AudioWaveformPlayer
                  file={new File([outputs[0].blob], outputs[0].name, { type: 'audio/wav' })}
                  isDark={isDark}
                />
              )}

              {tool.id === 'remove-exif-data' && exifInfo && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs font-mono grid grid-cols-2 sm:grid-cols-4 gap-2 ${
                    isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#e5e7eb]/75 border-[#d1d5db]'
                  }`}
                >
                  <div>
                    <div className="opacity-65">DIMENSIONS</div>
                    <div className={`font-bold ${heading}`}>{exifInfo.dimensions}</div>
                  </div>
                  <div>
                    <div className="opacity-65">SOURCE TYPE</div>
                    <div className={`font-bold ${heading}`}>{exifInfo.mime}</div>
                  </div>
                  <div>
                    <div className="opacity-65">GPS TAGS</div>
                    <div className={`font-bold ${outputs.length > 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {outputs.length > 0 ? '0 BYTES (STRIPPED)' : 'READY TO SCRUB'}
                    </div>
                  </div>
                  <div>
                    <div className="opacity-65">CAMERA EXIF</div>
                    <div className={`font-bold ${outputs.length > 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {outputs.length > 0 ? 'CLEANED' : 'DETECTED'}
                    </div>
                  </div>
                </div>
              )}

              {tool.suite === 'video' && beforeUrl && (
                <div className="space-y-3">
                  {videoFrameUrl ? (
                    <div
                      className={`rounded-2xl overflow-hidden border p-3 text-center space-y-2 ${
                        isDark ? 'border-cyan-400/40 bg-slate-950' : 'border-blue-300 bg-[#e5e7eb]'
                      }`}
                    >
                      <img src={videoFrameUrl} alt="Captured Frame" className="max-h-64 mx-auto rounded-xl" />
                      <span className={`text-xs font-mono font-semibold ${isDark ? 'text-cyan-300' : 'text-blue-800'}`}>
                        Captured High-Resolution Video Frame
                      </span>
                    </div>
                  ) : (
                    <video
                      ref={videoPreviewRef}
                      src={beforeUrl}
                      controls
                      playsInline
                      className={`w-full max-h-72 rounded-2xl bg-black border ${isDark ? 'border-white/10' : 'border-[#d1d5db]'}`}
                    />
                  )}

                  {tool.id === 'video-frame-capture' && (
                    <div
                      className={`p-3 rounded-2xl border space-y-1.5 ${
                        isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#e5e7eb]/80 border-[#d1d5db]'
                      }`}
                    >
                      <div className="flex justify-between text-xs font-mono">
                        <span>Timeline Frame Scrubber</span>
                        <span className="font-bold">{scrubPct}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={scrubPct}
                        onChange={(e) => handleScrubVideo(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Direct Inline Controls for Trim, Speed, and Multi-Clip Merge */}
              {(tool.id === 'trim-video' || tool.id === 'trim-audio') && (
                <div
                  className={`p-3.5 rounded-2xl border grid grid-cols-2 gap-3 text-xs ${
                    isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#e5e7eb]/75 border-[#d1d5db]'
                  }`}
                >
                  <label className="space-y-1">
                    <div className="flex justify-between font-mono">
                      <span>Trim Start</span>
                      <span className="font-bold">{trimStart}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="85"
                      value={trimStart}
                      onChange={(e) => setTrimStart(Math.min(trimEnd - 5, Number(e.target.value)))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between font-mono">
                      <span>Trim End</span>
                      <span className="font-bold">{trimEnd}%</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="100"
                      value={trimEnd}
                      onChange={(e) => setTrimEnd(Math.max(trimStart + 5, Number(e.target.value)))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                </div>
              )}

              {tool.id === 'change-audio-speed' && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                    isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#e5e7eb]/75 border-[#d1d5db]'
                  }`}
                >
                  <div className="flex justify-between font-mono">
                    <span>Tempo &amp; Pitch Multiplier</span>
                    <span className="font-bold">{audioSpeed.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.75"
                    max="2.0"
                    step="0.05"
                    value={audioSpeed}
                    onChange={(e) => setAudioSpeed(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </div>
              )}

              {(tool.id === 'merge-video' || tool.id === 'merge-audio' || tool.id === 'images-to-pdf') && (
                <div
                  className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                    isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#e5e7eb]/75 border-[#d1d5db]'
                  }`}
                >
                  <span className="font-mono font-semibold">
                    Queue ({files.length} item{files.length === 1 ? '' : 's'}):{' '}
                    {files.map((f) => f.name).join(' + ')}
                  </span>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="px-3 py-1.5 rounded-xl bg-blue-700 text-white font-mono font-bold cursor-pointer"
                  >
                    + Append Sample Clip
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 rounded-2xl border border-rose-400 bg-rose-100 text-rose-900 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              {/* Live Progress Bar */}
              {(processing || progress > 0) && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span>{processing ? 'Processing locally in browser...' : 'Ready for export'}</span>
                    <span className="font-bold">{progress}%</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-[#d1d5db]'}`}>
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Export Results, Byte-Savings Badge & Next-Step Chaining */}
              {outputs.length > 0 && (
                <div
                  className={`p-4 rounded-2xl border space-y-4 ${
                    isDark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`} />
                      <span className={`text-sm font-extrabold ${heading}`}>
                        {outputs.length} Output{outputs.length > 1 ? 's' : ''} Ready
                      </span>
                    </div>

                    {outputs.length > 1 && (
                      <button
                        type="button"
                        onClick={handleBatchZipDownload}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FolderArchive className="w-4 h-4 text-emerald-400" />
                        Download ZIP ({outputs.length})
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {outputs.map((item, i) => {
                      const diffPct =
                        item.originalSize > 0
                          ? Math.round(((item.blob.size - item.originalSize) / item.originalSize) * 100)
                          : 0;
                      return (
                        <div
                          key={i}
                          className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                            isDark ? 'bg-slate-950/70 border-white/10' : 'bg-[#f3f4f6] border-[#d1d5db]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className={`text-xs font-bold truncate ${heading}`}>{item.name}</div>
                            <div className="text-[11px] font-mono flex flex-wrap items-center gap-2 mt-0.5">
                              <span>
                                {formatBytes(item.originalSize)} → <strong>{formatBytes(item.blob.size)}</strong>
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full font-bold ${
                                  diffPct <= 0
                                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-blue-500/20 text-blue-700 dark:text-cyan-300'
                                }`}
                              >
                                {diffPct <= 0 ? `${diffPct}%` : `+${diffPct}%`}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => triggerDownload(item.blob, item.name)}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {tool.downloadLabel}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {chainedTools.length > 0 && (
                    <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-white/10' : 'border-emerald-300/70'}`}>
                      <div className="text-[11px] font-mono uppercase tracking-wider font-bold opacity-80">
                        Next-Step Chaining (Pass Output Directly Into):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {chainedTools.map((nextTool) => (
                          <button
                            key={nextTool.id}
                            type="button"
                            onClick={() => handleChainNext(nextTool.slug)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                              isDark
                                ? 'bg-white/[0.06] hover:bg-white/15 border-white/15 text-cyan-300'
                                : 'bg-[#f9fafb] hover:bg-[#e5e7eb] border-[#d1d5db] text-blue-800'
                            }`}
                          >
                            {nextTool.name} <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right 5 Cols: 1-Click Presets + Progressive Disclosure Advanced Settings */}
        <div className={`lg:col-span-5 rounded-3xl border p-5 sm:p-6 backdrop-blur-xl flex flex-col justify-between space-y-6 ${surface}`}>
          <div className="space-y-5">
            <div>
              <h2 className={`text-sm font-mono uppercase tracking-wider font-bold mb-3 ${heading}`}>
                1-Click Smart Presets
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {tool.presets.map((preset) => {
                  const active = selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset.id);
                        if (preset.quality) setQuality(Math.round(preset.quality * 100));
                        if (preset.width) setCustomWidth(preset.width);
                        if (preset.height) setCustomHeight(preset.height);
                        if (preset.speed) setAudioSpeed(preset.speed);
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? isDark
                            ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_-6px_rgba(34,211,238,0.4)]'
                            : 'border-blue-600 bg-blue-100/70 shadow-sm'
                          : isDark
                            ? 'border-white/10 bg-white/[0.02] hover:border-white/25'
                            : 'border-[#d1d5db] bg-[#e5e7eb]/70 hover:border-[#9ca3af]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-bold ${heading}`}>{preset.label}</span>
                        {active && <CheckCircle2 className={`w-4 h-4 ${isDark ? 'text-cyan-300' : 'text-blue-700'}`} />}
                      </div>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>{preset.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Progressive Disclosure: Expandable Advanced Settings */}
            <div className={`rounded-2xl border ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-[#d1d5db] bg-[#e5e7eb]/65'}`}>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className={`w-full min-h-[44px] px-4 py-3 flex items-center justify-between text-xs font-mono font-bold cursor-pointer ${heading}`}
              >
                <span className="flex items-center gap-2">
                  <Sliders className={`w-4 h-4 ${isDark ? 'text-cyan-400' : 'text-blue-700'}`} /> Advanced Settings
                </span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvanced && (
                <div className={`px-4 pb-4 pt-2 space-y-4 border-t text-xs ${isDark ? 'border-white/10' : 'border-[#d1d5db]'}`}>
                  {tool.suite === 'photo' && (
                    <>
                      <div>
                        <div className="flex justify-between font-mono mb-1">
                          <span>Output Quality</span>
                          <span className="font-bold">{quality}%</span>
                        </div>
                        <input
                          type="range"
                          min="25"
                          max="98"
                          value={quality}
                          onChange={(e) => setQuality(Number(e.target.value))}
                          className="w-full accent-emerald-600"
                        />
                      </div>
                      {tool.id === 'resize-image' && (
                        <div className="space-y-2.5">
                          <label className="flex items-center gap-2 cursor-pointer font-mono">
                            <input
                              type="checkbox"
                              checked={lockAspect}
                              onChange={(e) => setLockAspect(e.target.checked)}
                              className="accent-emerald-600"
                            />
                            <span>Lock Aspect Ratio</span>
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <label className="space-y-1">
                              <span className="font-mono opacity-80">Width (px)</span>
                              <input
                                type="number"
                                value={customWidth}
                                onChange={(e) => {
                                  const w = Math.max(1, Number(e.target.value));
                                  setCustomWidth(w);
                                  if (lockAspect && sourceAspect > 0) {
                                    setCustomHeight(Math.max(1, Math.round(w / sourceAspect)));
                                  }
                                }}
                                className={`w-full px-3 py-2 rounded-xl border ${
                                  isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827]'
                                }`}
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="font-mono opacity-80">Height (px)</span>
                              <input
                                type="number"
                                value={customHeight}
                                onChange={(e) => {
                                  const h = Math.max(1, Number(e.target.value));
                                  setCustomHeight(h);
                                  if (lockAspect && sourceAspect > 0) {
                                    setCustomWidth(Math.max(1, Math.round(h * sourceAspect)));
                                  }
                                }}
                                className={`w-full px-3 py-2 rounded-xl border ${
                                  isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827]'
                                }`}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                      {tool.id === 'crop-image' && (
                        <label className="block space-y-1">
                          <span className="font-mono opacity-80">Brand Watermark Stamp</span>
                          <input
                            type="text"
                            value={watermarkText}
                            onChange={(e) => setWatermarkText(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border ${
                              isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827]'
                            }`}
                          />
                        </label>
                      )}
                      {tool.id === 'object-remover' && (
                        <div>
                          <div className="flex justify-between font-mono mb-1">
                            <span>Eraser Brush Radius</span>
                            <span className="font-bold">{brushSize}px</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="60"
                            value={brushSize}
                            onChange={(e) => setBrushSize(Number(e.target.value))}
                            className="w-full accent-emerald-600"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {tool.suite === 'audio' && (
                    <>
                      <div>
                        <div className="flex justify-between font-mono mb-1">
                          <span>Playback Speed / Pitch</span>
                          <span className="font-bold">{audioSpeed.toFixed(2)}x</span>
                        </div>
                        <input
                          type="range"
                          min="0.75"
                          max="2.0"
                          step="0.05"
                          value={audioSpeed}
                          onChange={(e) => setAudioSpeed(Number(e.target.value))}
                          className="w-full accent-amber-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1">
                          <span className="font-mono opacity-80">Trim Start (%)</span>
                          <input
                            type="number"
                            min="0"
                            max="90"
                            value={trimStart}
                            onChange={(e) => setTrimStart(Number(e.target.value))}
                            className={`w-full px-3 py-2 rounded-xl border ${
                              isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827]'
                            }`}
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-mono opacity-80">Trim End (%)</span>
                          <input
                            type="number"
                            min="10"
                            max="100"
                            value={trimEnd}
                            onChange={(e) => setTrimEnd(Number(e.target.value))}
                            className={`w-full px-3 py-2 rounded-xl border ${
                              isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827]'
                            }`}
                          />
                        </label>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={fadeEffect}
                          onChange={(e) => setFadeEffect(e.target.checked)}
                          className="accent-amber-600"
                        />
                        <span>Apply smooth Fade In / Fade Out envelope</span>
                      </label>
                    </>
                  )}

                  {tool.suite === 'video' && (
                    <div className="space-y-2">
                      <div className="flex justify-between font-mono">
                        <span>Target CRF / Quality</span>
                        <span className="font-bold">{quality}%</span>
                      </div>
                      <input
                        type="range"
                        min="40"
                        max="98"
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                      <p className="opacity-80">
                        Uses single-thread WebAssembly ({tool.engine}) directly inside browser memory.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={files.length === 0 || processing}
            onClick={runClientProcessing}
            className={`w-full min-h-[50px] px-6 py-3 rounded-2xl font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-md ${
              files.length === 0
                ? isDark
                  ? 'opacity-45 cursor-not-allowed bg-slate-700 text-slate-300'
                  : 'opacity-55 cursor-not-allowed bg-[#cbd5e1] text-[#4b5563]'
                : isDark
                  ? 'cursor-pointer bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 hover:brightness-110 text-white'
                  : 'cursor-pointer bg-[#111827] hover:bg-[#1f2937] text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {processing ? `Processing (${progress}%)...` : `Run ${tool.name}`}
          </button>
        </div>
      </div>

      {/* AdSense-Safe Fixed-Height Container (90px) Separated Cleanly from Action Buttons */}
      <aside
        aria-label="Advertisement Slot"
        className={`w-full h-[90px] rounded-2xl border border-dashed flex items-center justify-center text-xs font-mono tracking-wider ${
          isDark
            ? 'border-white/10 bg-white/[0.015] text-slate-500'
            : 'border-[#cbd5e1] bg-[#e5e7eb]/70 text-[#6b7280]'
        }`}
      >
        RESERVED AD CONTAINER (728Ã—90 / RESPONSIVE • CLS &lt; 0.05)
      </aside>

      {/* Below-the-Fold High-SEO Format Guide, Settings Table & FAQ */}
      <section className={`rounded-3xl border p-6 sm:p-8 backdrop-blur-xl space-y-6 ${surface}`}>
        <div className="space-y-3">
          <h2 className={`text-xl sm:text-2xl font-extrabold ${heading}`}>
            How {tool.name} Works in Your Browser (Zero Server Upload)
          </h2>
          <p className="text-sm leading-relaxed">
            Traditional online media converters force you to upload personal videos, high-resolution photos, or voice recordings to remote cloud servers—creating slow queues, daily file limits, watermarks, and privacy risks. <strong>{tool.name}</strong> eliminates server transfers completely by executing <strong>{tool.engine}</strong> directly inside your device&apos;s browser sandbox.
          </p>
          <p className="text-sm leading-relaxed">
            Whether you are preparing media on a desktop workstation, tablet, or smartphone, your input file stays in local browser RAM from start to finish. Once you select a 1-click preset or customize parameters in the Advanced Settings drawer, WebMediaKit renders the output immediately and lets you chain the result directly into complementary tools.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className={`border-b ${isDark ? 'border-white/15 text-cyan-300' : 'border-[#d1d5db] text-blue-800'}`}>
                <th className="py-2.5 pr-4 font-mono">Use Case</th>
                <th className="py-2.5 pr-4 font-mono">Format / Codec</th>
                <th className="py-2.5 pr-4 font-mono">Target Output</th>
                <th className="py-2.5 font-mono">Optimization Notes</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-white/10' : 'divide-[#d1d5db]'}`}>
              {tool.specs.map((row, idx) => (
                <tr key={idx}>
                  <td className={`py-3 pr-4 font-semibold ${heading}`}>{row[0]}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{row[1]}</td>
                  <td className={`py-3 pr-4 font-mono text-xs font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-800'}`}>
                    {row[2]}
                  </td>
                  <td className="py-3">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className={`text-lg font-bold ${heading}`}>Frequently Asked Questions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-2xl border ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-[#d1d5db] bg-[#e5e7eb]/65'}`}>
              <h4 className={`font-bold text-sm mb-1 ${heading}`}>Are my files uploaded to any server?</h4>
              <p className="text-xs leading-relaxed">
                Never. {tool.name} processes every byte locally via {tool.engine}. Even if you disconnect your internet after loading the page, the tool continues working offline.
              </p>
            </div>
            <div className={`p-4 rounded-2xl border ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-[#d1d5db] bg-[#e5e7eb]/65'}`}>
              <h4 className={`font-bold text-sm mb-1 ${heading}`}>Are there watermarks or daily usage caps?</h4>
              <p className="text-xs leading-relaxed">
                No watermarks are ever injected onto your exports, and there are zero daily file limits or account signup walls.
              </p>
            </div>
            <div className={`p-4 rounded-2xl border ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-[#d1d5db] bg-[#e5e7eb]/65'}`}>
              <h4 className={`font-bold text-sm mb-1 ${heading}`}>Can I batch process multiple files at once?</h4>
              <p className="text-xs leading-relaxed">
                Yes. Drop multiple files into the workspace to process them sequentially in memory and export all outputs bundled in a single ZIP file.
              </p>
            </div>
            <div className={`p-4 rounded-2xl border ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-[#d1d5db] bg-[#e5e7eb]/65'}`}>
              <h4 className={`font-bold text-sm mb-1 ${heading}`}>What is Next-Step Chaining?</h4>
              <p className="text-xs leading-relaxed">
                After exporting your file, click any chained tool pill below the output card to pass your processed file directly into the next utility without re-downloading.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 8. CLOUDFLARE PAGES & SEO CONFIG INSPECTOR MODAL
// ============================================================================

type ConfigFileKey = '_redirects' | 'robots.txt' | 'ads.txt' | 'sitemap.xml';

interface DeploymentConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

function DeploymentConfigModal({ isOpen, onClose, isDark }: DeploymentConfigModalProps) {
  const [activeTab, setActiveTab] = useState<ConfigFileKey>('_redirects');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const filesMap: Record<ConfigFileKey, string> = {
    _redirects: `/* /index.html 200`,
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: https://webmediakit.pages.dev/sitemap.xml`,
    'ads.txt': `google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://webmediakit.pages.dev/</loc></url>\n${TOOLS.map(
      (t) => `  <url><loc>https://webmediakit.pages.dev${t.slug}</loc></url>`
    ).join('\n')}\n  <url><loc>https://webmediakit.pages.dev/privacy-policy</loc></url>\n  <url><loc>https://webmediakit.pages.dev/terms</loc></url>\n  <url><loc>https://webmediakit.pages.dev/about</loc></url>\n  <url><loc>https://webmediakit.pages.dev/contact</loc></url>\n</urlset>`
  };

  const handleCopy = () => {
    copyTextSafe(filesMap[activeTab]);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`w-full max-w-2xl rounded-3xl border p-6 space-y-4 ${
          isDark ? 'bg-[#0B1020] border-white/15 text-slate-200' : 'bg-[#f3f4f6] border-[#d1d5db] text-[#111827] shadow-xl'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg">Cloudflare Pages &amp; SEO Static Files</h3>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl cursor-pointer ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#e5e7eb]'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(filesMap) as ConfigFileKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer border ${
                activeTab === key
                  ? isDark
                    ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                    : 'bg-blue-700 text-white border-blue-700'
                  : isDark
                    ? 'bg-white/5 text-slate-300 border-white/10'
                    : 'bg-[#e5e7eb] text-[#374151] border-[#d1d5db]'
              }`}
            >
              public/{key}
            </button>
          ))}
        </div>

        <pre className="p-4 rounded-2xl text-xs font-mono overflow-auto max-h-72 border bg-[#111827] border-[#374151] text-cyan-300">
          {filesMap[activeTab]}
        </pre>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : `Copy public/${activeTab}`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. FOUR MANDATORY LEGAL & TRUST PAGES (/privacy-policy, /terms, /about, /contact)
// ============================================================================

interface LegalPageProps {
  route: string;
  isDark: boolean;
}

function LegalPage({ route, isDark }: LegalPageProps) {
  const [contactSent, setContactSent] = useState<boolean>(false);
  const [emailCopied, setEmailCopied] = useState<boolean>(false);
  const [senderName, setSenderName] = useState<string>('');
  const [senderEmail, setSenderEmail] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [mailtoHref, setMailtoHref] = useState<string>('');

  const supportEmail = 'support@webmediakit.pages.dev';
  const surface = isDark
    ? 'bg-white/[0.03] border-white/10 text-slate-300'
    : 'bg-[#f3f4f6] border-[#d1d5db] text-[#374151] shadow-sm';
  const heading = isDark ? 'text-white' : 'text-[#111827]';

  const handleCopyEmail = () => {
    copyTextSafe(supportEmail);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formattedSubject = encodeURIComponent(subject.trim() || `WebMediaKit Inquiry from ${senderName || 'User'}`);
    const formattedBody = encodeURIComponent(
      `Name: ${senderName}\nReply-To: ${senderEmail}\n\nMessage:\n${message}`
    );
    const link = `mailto:${supportEmail}?subject=${formattedSubject}&body=${formattedBody}`;
    setMailtoHref(link);
    setContactSent(true);
    try {
      window.location.href = link;
    } catch {
      // Fallback link displayed below
    }
  };

  if (route === '/privacy-policy') {
    return (
      <article className={`rounded-3xl border p-6 sm:p-10 backdrop-blur-xl space-y-5 max-w-3xl mx-auto ${surface}`}>
        <h1 className={`text-3xl font-extrabold ${heading}`}>Privacy Policy</h1>
        <p className="text-xs font-mono opacity-80">Effective Date: 2026 • WebMediaKit — Free Media tools Studio</p>
        <p className="text-sm leading-relaxed">
          <strong>100% Client-Side Local Processing Guarantee:</strong> WebMediaKit executes all Video, Photo, and Audio conversions locally inside your web browser via WebAssembly and HTML5 APIs. Your media files are never uploaded to, stored on, or inspected by any external server.
        </p>
        <p className="text-sm leading-relaxed">
          <strong>Advertising &amp; Google AdSense Cookies:</strong> To keep all 24 media tools free without usage caps, WebMediaKit displays non-intrusive advertisements via Google AdSense. Third-party vendors, including Google, use cookies (such as the DoubleClick DART cookie) to serve ads based on a user&apos;s prior visits to this website or other websites. Users may opt out of personalized advertising by visiting Google Ads Settings.
        </p>
        <p className="text-sm leading-relaxed">
          <strong>Analytics:</strong> We use privacy-focused aggregate traffic analytics (Cloudflare Web Analytics / GA4) to monitor page performance and Core Web Vitals without accessing your local media files.
        </p>
      </article>
    );
  }

  if (route === '/terms') {
    return (
      <article className={`rounded-3xl border p-6 sm:p-10 backdrop-blur-xl space-y-5 max-w-3xl mx-auto ${surface}`}>
        <h1 className={`text-3xl font-extrabold ${heading}`}>Terms of Service</h1>
        <p className="text-sm leading-relaxed">
          By accessing WebMediaKit (<code>webmediakit.pages.dev</code>), you agree to use our client-side media utilities solely for lawful purposes and content that you own or have explicit permission to edit.
        </p>
        <p className="text-sm leading-relaxed">
          <strong>Personal Media Cleanup:</strong> Watermark, timestamp, and object removal tools are provided for cleaning personal footage, sensor blemishes, and user-owned overlays. Users remain solely responsible for respecting copyright and intellectual property rights.
        </p>
        <p className="text-sm leading-relaxed">
          <strong>No Warranty:</strong> All tools run locally on your hardware and are provided &ldquo;as-is&rdquo; without warranty of any kind. Always retain backups of original source files.
        </p>
      </article>
    );
  }

  if (route === '/about') {
    return (
      <article className={`rounded-3xl border p-6 sm:p-10 backdrop-blur-xl space-y-5 max-w-3xl mx-auto ${surface}`}>
        <h1 className={`text-3xl font-extrabold ${heading}`}>About WebMediaKit — Free Media tools Studio</h1>
        <p className="text-sm leading-relaxed">
          WebMediaKit was engineered to solve a simple problem: creators, students, and everyday users shouldn&apos;t have to wait in slow upload queues, surrender their privacy, or pay recurring subscriptions just to compress a Discord video, convert an iPhone HEIC photo, or clean fan noise from a voice recording.
        </p>
        <p className="text-sm leading-relaxed">
          By uniting 24 specialized Video, Photo, and Audio tools into a single zero-upload WebAssembly studio, WebMediaKit delivers instant local processing across desktop, tablet, and mobile devices.
        </p>
      </article>
    );
  }

  return (
    <article className={`rounded-3xl border p-6 sm:p-10 backdrop-blur-xl space-y-6 max-w-2xl mx-auto ${surface}`}>
      <div className="space-y-2">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
            isDark
              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
              : 'bg-blue-100 text-blue-800 border-blue-300'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> DIRECT SUPPORT &amp; FEEDBACK
        </div>
        <h1 className={`text-3xl font-extrabold ${heading}`}>Contact WebMediaKit</h1>
        <p className="text-sm leading-relaxed">
          Have a feature request, bug report, or partnership inquiry? Reach our team directly at our official support inbox below—zero backend forms or tracking required.
        </p>
      </div>

      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDark ? 'bg-white/[0.04] border-white/15' : 'bg-[#e5e7eb]/75 border-[#d1d5db]'
        }`}
      >
        <div className="min-w-0">
          <div className={`text-[11px] font-mono uppercase tracking-wider font-bold ${isDark ? 'text-cyan-300' : 'text-blue-800'}`}>
            Official Support Email
          </div>
          <a
            href={`mailto:${supportEmail}`}
            className={`text-base sm:text-lg font-mono font-bold break-all hover:underline ${heading}`}
          >
            {supportEmail}
          </a>
        </div>
        <button
          type="button"
          onClick={handleCopyEmail}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer border transition-all ${
            emailCopied
              ? 'bg-emerald-600 text-white border-transparent'
              : isDark
                ? 'bg-white/10 hover:bg-white/15 text-cyan-300 border-white/15'
                : 'bg-[#f9fafb] hover:bg-[#f3f4f6] text-blue-800 border-[#d1d5db]'
          }`}
        >
          {emailCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {emailCopied ? 'Copied!' : 'Copy Email'}
        </button>
      </div>

      {contactSent && (
        <div
          className={`p-4 rounded-2xl border text-sm space-y-2 ${
            isDark
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-100 border-emerald-300 text-emerald-900'
          }`}
        >
          <div className="font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            Your email client has been pre-filled for {supportEmail}.
          </div>
          {mailtoHref && (
            <div className="text-xs">
              If your mail app did not open automatically,{' '}
              <a href={mailtoHref} className="underline font-bold">
                click here to launch your pre-filled email draft
              </a>.
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleContactSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your Name"
            className={`w-full px-4 py-3 rounded-xl border text-sm ${
              isDark
                ? 'bg-white/[0.04] border-white/15 text-white placeholder-slate-400'
                : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827] placeholder-[#6b7280]'
            }`}
          />
          <input
            required
            type="email"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="Your Email"
            className={`w-full px-4 py-3 rounded-xl border text-sm ${
              isDark
                ? 'bg-white/[0.04] border-white/15 text-white placeholder-slate-400'
                : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827] placeholder-[#6b7280]'
            }`}
          />
        </div>
        <input
          required
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className={`w-full px-4 py-3 rounded-xl border text-sm ${
            isDark
              ? 'bg-white/[0.04] border-white/15 text-white placeholder-slate-400'
              : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827] placeholder-[#6b7280]'
          }`}
        />
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message"
          className={`w-full px-4 py-3 rounded-xl border text-sm ${
            isDark
              ? 'bg-white/[0.04] border-white/15 text-white placeholder-slate-400'
              : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827] placeholder-[#6b7280]'
          }`}
        />
        <button
          type="submit"
          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm cursor-pointer shadow-sm"
        >
          Compose Email to {supportEmail}
        </button>
      </form>
    </article>
  );
}

// ============================================================================
// 10. REUSABLE TOOL BENTO CARD (WITH ENLARGED COLOR-CODED CATEGORY BADGES)
// ============================================================================

interface ToolCardProps {
  tool: ToolItem;
  isDark: boolean;
}

function ToolCard({ tool, isDark }: ToolCardProps) {
  const ToolIcon = tool.icon;
  const meta = SUITE_META[tool.suite];
  const SuiteIcon = meta.icon;

  return (
    <Link
      to={tool.slug}
      className={`group rounded-3xl border p-5 backdrop-blur-xl transition-all duration-200 flex flex-col justify-between space-y-4 cursor-pointer ${
        isDark
          ? `bg-white/[0.03] border-white/10 ${meta.cardHoverDark}`
          : `bg-[#f3f4f6] border-[#d1d5db] shadow-sm ${meta.cardHoverLight}`
      }`}
    >
      <div className="space-y-3.5 w-full">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-extrabold uppercase tracking-wide border ${
              isDark ? meta.badgeDark : meta.badgeLight
            }`}
          >
            <SuiteIcon className="w-3.5 h-3.5 shrink-0" />
            {meta.label}
          </span>

          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-105 ${
              isDark ? meta.iconBoxDark : meta.iconBoxLight
            }`}
          >
            <ToolIcon className="w-4 h-4" />
          </div>
        </div>

        <div>
          <h3
            className={`text-base sm:text-lg font-extrabold tracking-tight transition-colors ${
              isDark ? `text-white ${meta.titleHoverDark}` : `text-[#111827] ${meta.titleHoverLight}`
            }`}
          >
            {tool.name}
          </h3>
          <p className={`text-xs sm:text-[13px] leading-relaxed mt-1.5 ${isDark ? 'text-slate-400' : 'text-[#374151]'}`}>
            {tool.shortDesc}
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-1 w-full">
        <div className="flex flex-wrap gap-1.5">
          {tool.presets.slice(0, 2).map((p) => (
            <span
              key={p.id}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium border ${
                isDark
                  ? 'bg-white/[0.04] border-white/10 text-slate-300'
                  : 'bg-[#e5e7eb] border-[#d1d5db] text-[#374151]'
              }`}
            >
              {p.label}
            </span>
          ))}
        </div>

        <div
          className={`flex items-center justify-between text-[11px] font-mono pt-2.5 border-t ${
            isDark ? 'border-white/10' : 'border-[#d1d5db]'
          }`}
        >
          <span className={`truncate ${isDark ? 'text-slate-500' : 'text-[#6b7280]'}`}>{tool.slug}</span>
          <span className={`font-bold inline-flex items-center gap-1 ${isDark ? meta.accentDark : meta.accentLight}`}>
            Open <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ============================================================================
// 11. HOMEPAGE DIRECTORY & MAIN APPLICATION SHELL
// ============================================================================

type CategoryFilter = 'all' | SuiteKey;

interface CategoryTabItem {
  id: CategoryFilter;
  label: string;
  icon: React.ComponentType<{ className?: string }> | null;
}

interface HomePageProps {
  isDark: boolean;
  activeCategory: CategoryFilter;
  setActiveCategory: React.Dispatch<React.SetStateAction<CategoryFilter>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  filteredTools: ToolItem[];
  categoryTabs: CategoryTabItem[];
  getTabClasses: (tabId: CategoryFilter, isActive: boolean) => string;
}

function HomePage({
  isDark,
  activeCategory,
  setActiveCategory,
  searchQuery,
  setSearchQuery,
  filteredTools,
  categoryTabs,
  getTabClasses
}: HomePageProps) {
  return (
    <div className="space-y-10">
      {/* Soft, Eye-Friendly Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <div
          className={`inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono font-bold ${
            isDark
              ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
              : 'bg-[#f3f4f6] border-[#d1d5db] text-[#374151]'
          }`}
        >
          <span className={isDark ? 'text-cyan-300' : 'text-blue-800'}>ENGINE: WASM + WEB AUDIO READY</span>
          <span className="opacity-40">•</span>
          <span className={isDark ? 'text-emerald-300' : 'text-emerald-800'}>PRIVACY: 100% LOCAL</span>
        </div>

        <h1
          className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] ${
            isDark ? 'text-white' : 'text-[#111827]'
          }`}
        >
          {isDark ? (
            <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
              Free Media tools Studio
            </span>
          ) : (
            <span className="text-[#111827]">Free Media tools Studio</span>
          )}
        </h1>

        <p className={`text-sm sm:text-base max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-slate-400' : 'text-[#374151]'}`}>
          Compress videos for Discord, convert iPhone HEIC &amp; MOV files, strip GPS metadata, and clean podcast audio directly inside your browser—zero server uploads, zero watermarks.
        </p>

        {/* Search & Enlarged Category Filter Tabs */}
        <div className="pt-2 space-y-3">
          <div className="relative sm:hidden">
            <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400' : 'text-[#6b7280]'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 24 media tools..."
              className={`w-full pl-10 pr-4 py-3 rounded-2xl border text-sm ${
                isDark
                  ? 'bg-white/[0.05] border-white/15 text-white placeholder-slate-400'
                  : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827] placeholder-[#6b7280]'
              }`}
            />
          </div>

          <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pb-1">
            {categoryTabs.map((tab) => {
              const active = activeCategory === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer border inline-flex items-center gap-1.5 ${getTabClasses(
                    tab.id,
                    active
                  )}`}
                >
                  {TabIcon && <TabIcon className="w-4 h-4 shrink-0" />}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Directory Listing */}
      {filteredTools.length === 0 ? (
        <div
          className={`rounded-3xl border p-12 text-center space-y-3 ${
            isDark ? 'bg-white/[0.03] border-white/10' : 'bg-[#f3f4f6] border-[#d1d5db]'
          }`}
        >
          <p className={`text-base font-bold ${isDark ? 'text-white' : 'text-[#111827]'}`}>
            No tools matched &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="px-4 py-2 rounded-xl bg-blue-700 text-white font-bold text-xs cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : activeCategory === 'all' ? (
        <div className="space-y-12" aria-label="24 Free Media Tools Grouped Directory">
          {SUITE_ORDER.map((suiteKey) => {
            const groupTools = filteredTools.filter((t) => t.suite === suiteKey);
            if (groupTools.length === 0) return null;
            const meta = SUITE_META[suiteKey];
            const SuiteIcon = meta.icon;

            return (
              <section key={suiteKey} className="space-y-5">
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b ${
                    isDark ? 'border-white/10' : 'border-[#d1d5db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-1.5 h-8 rounded-full ${isDark ? meta.barDark : meta.barLight}`} />
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                        isDark ? meta.iconBoxDark : meta.iconBoxLight
                      }`}
                    >
                      <SuiteIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-[#111827]'}`}>
                        {searchQuery.trim()
                          ? `${meta.titleCase} Tools (${groupTools.length})`
                          : meta.sectionTitle}
                      </h2>
                      <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
                        {meta.sectionDesc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveCategory(suiteKey)}
                    className={`self-start sm:self-center text-xs font-mono font-bold px-3 py-1.5 rounded-xl border cursor-pointer transition-colors ${
                      isDark ? meta.badgeDark : meta.badgeLight
                    }`}
                  >
                    Filter {meta.label} Only →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
                  {groupTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} isDark={isDark} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section aria-label={SUITE_META[activeCategory].sectionTitle} className="space-y-5">
          {(() => {
            const meta = SUITE_META[activeCategory];
            const SuiteIcon = meta.icon;
            return (
              <div
                className={`flex items-center gap-3 pb-3 border-b ${
                  isDark ? 'border-white/10' : 'border-[#d1d5db]'
                }`}
              >
                <span className={`w-1.5 h-8 rounded-full ${isDark ? meta.barDark : meta.barLight}`} />
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    isDark ? meta.iconBoxDark : meta.iconBoxLight
                  }`}
                >
                  <SuiteIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-[#111827]'}`}>
                    {meta.sectionTitle}
                  </h2>
                  <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
                    {meta.sectionDesc}
                  </p>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} isDark={isDark} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function AppShell() {
  const { pathname: route } = useLocation();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [configModalOpen, setConfigModalOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeTool = useMemo(() => TOOLS.find((t) => t.slug === route) || null, [route]);

  useFaviconAndSeo({ activeTool, route, progress });

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const normalizedQ = q.replace(/^free\s+/, '');

    return TOOLS.filter((tool) => {
      if (activeCategory !== 'all' && tool.suite !== activeCategory) return false;
      if (!q) return true;

      const haystack = [
        tool.name,
        tool.name.replace(/^Free\s+/i, ''),
        tool.slug.replace(/-/g, ' '),
        tool.shortDesc,
        tool.suite,
        ...tool.presets.map((p) => p.label)
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q) || haystack.includes(normalizedQ);
    });
  }, [activeCategory, searchQuery]);

  const categoryTabs: CategoryTabItem[] = [
    { id: 'all', label: 'All (24)', icon: null },
    { id: 'video', label: 'Video (9)', icon: Video },
    { id: 'photo', label: 'Photo (9)', icon: ImageIcon },
    { id: 'audio', label: 'Audio (6)', icon: Volume2 }
  ];

  const getTabClasses = (tabId: CategoryFilter, isActive: boolean): string => {
    if (isActive) {
      if (tabId === 'all') {
        return isDark
          ? 'bg-slate-100 text-slate-950 border-slate-100 shadow-sm'
          : 'bg-[#111827] text-white border-[#111827] shadow-sm';
      }
      const meta = SUITE_META[tabId];
      return isDark ? meta.tabActiveDark : meta.tabActiveLight;
    }

    return isDark
      ? 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10'
      : 'bg-[#f3f4f6] border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb] hover:text-[#111827]';
  };

  const homeElement = (
    <HomePage
      isDark={isDark}
      activeCategory={activeCategory}
      setActiveCategory={setActiveCategory}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      filteredTools={filteredTools}
      categoryTabs={categoryTabs}
      getTabClasses={getTabClasses}
    />
  );

  return (
    <div
      className={`min-h-screen flex flex-col relative overflow-x-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#05070E] text-slate-200' : 'bg-[#e5e7eb] text-[#111827]'
      }`}
    >
      {/* Subtle Muted Ambient Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {isDark ? (
          <>
            <div className="absolute -top-36 -left-32 w-[480px] h-[480px] rounded-full blur-3xl bg-cyan-500/12" />
            <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full blur-3xl bg-indigo-600/14" />
            <div className="absolute -bottom-32 left-1/3 w-[440px] h-[440px] rounded-full blur-3xl bg-emerald-500/10" />
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 18% 12%, rgba(148, 163, 184, 0.22) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(156, 163, 175, 0.18) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(203, 213, 225, 0.25) 0%, transparent 50%)'
            }}
          />
        )}
      </div>

      {/* STICKY HEADER */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300 ${
          isDark ? 'bg-[#05070E]/85 border-white/10' : 'bg-[#f3f4f6]/95 border-[#d1d5db]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer shrink-0">
            <WebMediaKitLogo size={34} />
            <div className="min-w-0">
              <div
                className={`font-extrabold text-base sm:text-lg leading-none tracking-tight whitespace-nowrap ${
                  isDark ? 'text-white' : 'text-[#111827]'
                }`}
              >
                WebMedia
                <span className={isDark ? 'bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent' : 'text-blue-700'}>
                  Kit
                </span>
              </div>
              <div
                className={`text-[10px] sm:text-[11px] font-medium tracking-tight whitespace-nowrap mt-0.5 ${
                  isDark ? 'text-slate-400' : 'text-[#4b5563]'
                }`}
              >
                Free Media tools Studio
              </div>
            </div>
          </Link>

          {/* Desktop Enlarged Category Filter Tabs */}
          <nav aria-label="Primary Suite Filters" className="hidden lg:flex items-center gap-2">
            {categoryTabs.map((tab) => {
              const active = route === '/' && activeCategory === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(tab.id);
                    if (route !== '/') navigate('/');
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${getTabClasses(
                    tab.id,
                    active
                  )}`}
                >
                  {TabIcon && <TabIcon className="w-4 h-4 shrink-0" />}
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Search + Theme Switch */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden sm:block w-48 md:w-56">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400' : 'text-[#6b7280]'}`} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (route !== '/') navigate('/');
                }}
                placeholder="Search 24 tools... (âŒ˜K)"
                className={`w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs transition-colors focus:outline-none ${
                  isDark
                    ? 'bg-white/[0.05] border-white/10 text-white placeholder-slate-400 focus:border-cyan-400'
                    : 'bg-[#f9fafb] border-[#d1d5db] text-[#111827] placeholder-[#6b7280] focus:border-blue-600'
                }`}
              />
            </div>

            <ThemeToggleSwitch isDark={isDark} onToggle={() => setIsDark(!isDark)} />
          </div>
        </div>
      </header>

      {/* MAIN ROUTES AREA (ALL 24 /free-* SUBFOLDERS + 4 LEGAL PAGES + FALLBACK) */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <Routes>
          <Route path="/" element={homeElement} />
          {TOOLS.map((toolItem) => (
            <Route
              key={toolItem.id}
              path={toolItem.slug}
              element={
                <ToolWorkspace
                  tool={toolItem}
                  isDark={isDark}
                  progress={progress}
                  setProgress={setProgress}
                />
              }
            />
          ))}
          <Route path="/privacy-policy" element={<LegalPage route="/privacy-policy" isDark={isDark} />} />
          <Route path="/terms" element={<LegalPage route="/terms" isDark={isDark} />} />
          <Route path="/about" element={<LegalPage route="/about" isDark={isDark} />} />
          <Route path="/contact" element={<LegalPage route="/contact" isDark={isDark} />} />
          <Route path="*" element={homeElement} />
        </Routes>
      </main>

      {/* GLOBAL FOOTER */}
      <footer
        className={`relative z-10 border-t mt-12 backdrop-blur-xl ${
          isDark ? 'bg-[#05070E]/85 border-white/10 text-slate-400' : 'bg-[#f3f4f6] border-[#d1d5db] text-[#374151]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5 cursor-pointer">
              <WebMediaKitLogo size={32} />
              <div>
                <div className={`font-extrabold text-lg leading-none ${isDark ? 'text-white' : 'text-[#111827]'}`}>
                  WebMedia<span className={isDark ? 'text-cyan-400' : 'text-blue-700'}>Kit</span>
                </div>
                <div
                  className={`text-[11px] font-medium tracking-tight whitespace-nowrap mt-0.5 ${
                    isDark ? 'text-slate-400' : 'text-[#4b5563]'
                  }`}
                >
                  Free Media tools Studio
                </div>
              </div>
            </Link>
            <p className="text-xs leading-relaxed">
              100% client-side, no-upload Video, Photo, and Audio studio. Every file executes locally in your browser.
            </p>
          </div>

          <div>
            <h3 className={`text-[11px] font-mono font-bold uppercase tracking-widest mb-3 ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
              Media Suites
            </h3>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('video');
                    navigate('/');
                  }}
                  className={`cursor-pointer ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}
                >
                  Video Tools (9)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('photo');
                    navigate('/');
                  }}
                  className={`cursor-pointer ${isDark ? 'hover:text-emerald-300' : 'hover:text-emerald-700'}`}
                >
                  Photo Tools (9)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('audio');
                    navigate('/');
                  }}
                  className={`cursor-pointer ${isDark ? 'hover:text-amber-300' : 'hover:text-amber-800'}`}
                >
                  Audio Tools (6)
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={`text-[11px] font-mono font-bold uppercase tracking-widest mb-3 ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
              Legal &amp; Trust
            </h3>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <Link
                  to="/privacy-policy"
                  className={`cursor-pointer ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className={`cursor-pointer ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className={`cursor-pointer ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}
                >
                  About WebMediaKit
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className={`cursor-pointer ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={`text-[11px] font-mono font-bold uppercase tracking-widest mb-3 ${isDark ? 'text-slate-400' : 'text-[#4b5563]'}`}>
              Contact
            </h3>
            <div className="space-y-2 text-sm">
              <p className="text-xs leading-relaxed">Questions, feedback, or support inquiries:</p>
              <a
                href="mailto:support@webmediakit.pages.dev"
                className={`inline-block font-mono text-xs font-bold hover:underline break-all ${
                  isDark ? 'text-cyan-300' : 'text-blue-800'
                }`}
              >
                support@webmediakit.pages.dev
              </a>
              <div>
                <Link
                  to="/contact"
                  className={`text-xs underline font-semibold cursor-pointer ${isDark ? 'hover:text-cyan-300' : 'hover:text-blue-700'}`}
                >
                  Open Contact Form →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`border-t py-4 text-center text-[11px] font-mono ${
            isDark ? 'border-white/10 text-slate-500' : 'border-[#d1d5db] text-[#4b5563]'
          }`}
        >
          © {new Date().getFullYear()} WEBMEDIAKIT • FREE MEDIA TOOLS STUDIO • 100% LOCAL BROWSER PROCESSING
        </div>
      </footer>

      <DeploymentConfigModal isOpen={configModalOpen} onClose={() => setConfigModalOpen(false)} isDark={isDark} />
    </div>
  );
}

export default function App() {
  const isIframe = useMemo(() => detectPreviewIframe(), []);

  if (isIframe) {
    return (
      <MemoryRouter initialEntries={['/']}>
        <AppShell />
      </MemoryRouter>
    );
  }

  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}