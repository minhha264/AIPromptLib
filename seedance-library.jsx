import { useState, useMemo } from "react";
import { Search, Copy, Check, X, ArrowRight, ExternalLink, ChevronRight, Globe, Star, Clock, Play, Zap, BookOpen, Users, Code, ChevronDown, Filter } from "lucide-react";

// ─── THEME ────────────────────────────────────────────────────────────────────
const T = {
  bg: '#09090f',
  bgCard: '#13131e',
  bgHover: '#1a1a28',
  sidebar: '#0d0d18',
  accent: '#d4972a',
  accentDim: 'rgba(212,151,42,0.13)',
  accentBorder: 'rgba(212,151,42,0.4)',
  text: '#eae8e3',
  muted: '#6f6d80',
  dim: '#3e3c52',
  border: 'rgba(255,255,255,0.07)',
  success: '#34d399',
};

// ─── DATA ─────────────────────────────────────────────────────────────────────

const CATS = [
  { id:'all',       label:'Tất cả',       icon:'🎬', color:'#d4972a' },
  { id:'cinematic', label:'Cinematic',     icon:'🎥', color:'#d4972a' },
  { id:'anime',     label:'Anime/Manga',   icon:'⚔️', color:'#a78bfa' },
  { id:'ugc',       label:'UGC/Social',    icon:'📱', color:'#34d399' },
  { id:'brand',     label:'Brand/Ads',     icon:'📣', color:'#60a5fa' },
  { id:'music',     label:'Music Video',   icon:'🎵', color:'#f472b6' },
  { id:'film',      label:'Short Film',    icon:'🎭', color:'#fb923c' },
  { id:'explainer', label:'Explainer',     icon:'📚', color:'#2dd4bf' },
  { id:'game',      label:'Game Cinematic',icon:'🎮', color:'#f87171' },
];

const DIFFICULTY = { beginner:'Cơ bản', intermediate:'Trung cấp', advanced:'Nâng cao' };
const DIFF_COLOR = { beginner:'#34d399', intermediate:'#d4972a', advanced:'#f87171' };

const PROMPTS = [
  { id:1, category:'cinematic', title:'Golden Hour Mountain Chase', difficulty:'intermediate', duration:'10-15s', resolution:'1080p',
    tags:['epic','landscape','action'],
    prompt:`Ultra-realistic cinematic sequence. A lone rider on horseback races across a vast mountain plain during golden hour. Camera starts from ground level tracking alongside at speed, sweeps up in a dramatic crane shot revealing snow-capped peaks. Warm amber lens flare. Shallow depth of field. Cinematic 2.39:1 letterbox. Shot on ARRI ALEXA with 35mm anamorphic lens. Physics-accurate dust trails and mane movement.`,
    tips:'Thêm @reference_image để giữ character consistency. Chỉ định lens cụ thể cho vibe điện ảnh chuyên nghiệp.' },

  { id:2, category:'cinematic', title:'Hitchcock Dolly Zoom', difficulty:'advanced', duration:'8-12s', resolution:'4K',
    tags:['psychological','thriller','technique'],
    prompt:`Psychological thriller using Hitchcock dolly zoom (vertigo effect). Woman stands at the end of a long empty corridor. Camera simultaneously zooms in while physically pulling back, creating disorienting spatial compression. Fluorescent lights flicker. Background stretches impossibly. Her expression shifts from curiosity to dread. Cold blue desaturated palette with single warm overhead light. IMAX film grain texture.`,
    tips:'Kỹ thuật nâng cao — mô tả hiệu ứng thật kỹ. Seedance 2.0 hiểu ngôn ngữ đạo diễn chuyên nghiệp.' },

  { id:3, category:'cinematic', title:'Underwater Bioluminescent Jellyfish', difficulty:'beginner', duration:'10s', resolution:'4K',
    tags:['nature','documentary','peaceful'],
    prompt:`BBC Planet Earth style underwater macro sequence. Extreme close-up of a bioluminescent jellyfish pulsing in deep ocean darkness. Camera slowly orbits the subject. Particles of plankton drift upward. Blue-violet ambient light creates ethereal glow. Sound design: deep resonant hum, water pressure ambience. Cinematic slow motion. 4K resolution.`,
    tips:'Tham chiếu style cụ thể (BBC Planet Earth) giúp Seedance hiểu tone mong muốn rõ hơn.' },

  { id:4, category:'cinematic', title:'Neo-Noir City Rain', difficulty:'intermediate', duration:'12s', resolution:'1080p',
    tags:['noir','rain','night','city'],
    prompt:`Neo-noir atmosphere. Overhead aerial shot of rain-slicked city street at 3am. Neon signs reflect in puddles — crimson, cobalt, gold. A lone figure in trenchcoat walks toward camera through fog. Rack focus from rain droplets on lens to figure in distance. Jazz bleeds from an unseen bar. Steam from manholes creates layered atmosphere. High contrast chiaroscuro shadows. Gordon Willis cinematography style.`,
    tips:'Âm nhạc và ambient sound được Seedance 2.0 tạo native — hãy mô tả cụ thể từng loại.' },

  { id:5, category:'cinematic', title:'Orbital Earth Descent Opening', difficulty:'intermediate', duration:'15s', resolution:'4K',
    tags:['space','epic','opening','cinematic'],
    prompt:`Epic film opening: Camera begins in space, Earth rotating below. Dramatic descending arc through atmosphere — heat shimmer and cloud break revealing vast mountain range. Interstellar-scale orchestral score swells. Golden hour light rakes across terrain. Final push reveals a single lit village far below. Christopher Nolan visual aesthetic. Continuous one-take feel.`,
    tips:'Dùng cho intro video hoặc trailer. Kết hợp @audio reference để sync nhạc nền chính xác.' },

  { id:6, category:'anime', title:'High-Speed Battle Anime Opening', difficulty:'intermediate', duration:'8s', resolution:'1080p',
    tags:['action','opening','shonen'],
    prompt:`High-speed shonen anime opening sequence. Quick-cut montage: protagonist with silver hair charges at superspeed, speed lines radiate outward, energy aura ignites around fists. Multiple clones of antagonist shatter like glass. Camera spins 360° mid-battle. Color palette: electric blue, white, deep crimson. Demon Slayer breathing animation fluidity meets Attack on Titan intensity. Orchestral J-rock soundtrack.`,
    tips:'Mô tả màu aura và kiểu tóc để giữ character consistency. Tham chiếu anime cụ thể rất hiệu quả.' },

  { id:7, category:'anime', title:'Studio Ghibli Village Walk', difficulty:'beginner', duration:'12s', resolution:'1080p',
    tags:['ghibli','peaceful','slice-of-life'],
    prompt:`Studio Ghibli art style: A young girl in a straw hat walks through sunlit countryside village. Tall grass sways in gentle wind, a cat follows at her heels. Cherry blossoms drift across frame. Camera follows gently at walking pace. Soft watercolor painted backgrounds. Fireflies emerge as evening approaches. Joe Hisaishi-style piano melody. Warm nostalgic atmosphere. Painted cel animation quality.`,
    tips:'"Painted cel animation" tăng tính thủ công. Ghibli style rất well-represented trong Seedance 2.0.' },

  { id:8, category:'anime', title:'Mecha Transformation Sequence', difficulty:'advanced', duration:'10s', resolution:'1080p',
    tags:['mecha','sci-fi','90s'],
    prompt:`Classic 90s anime mecha transformation sequence. Giant humanoid robot folds and reconfigures from spacecraft form. Chrome panels lock into place with satisfying mechanical clicks. Cockpit closes around pilot. Steam vents from joints. Rising sun creates dramatic silhouette. Camera rotates full 360°. Power-up bar fills to maximum in HUD overlay. Synth-electronic transformation theme with orchestral hit.`,
    tips:'Chỉ định thập niên (90s, modern) vì aesthetic mecha khác nhau đáng kể theo thời đại.' },

  { id:9, category:'anime', title:'Shonen Emotional Power-Up', difficulty:'beginner', duration:'8s', resolution:'1080p',
    tags:['shonen','power-up','emotional'],
    prompt:`Emotional shonen power-up scene. Teen protagonist kneels exhausted. Slowly stands — hair rises, eyes shift from brown to blazing gold. Energy erupts from body in a shockwave, debris flying outward. Companions gasp in background (blurred). Dramatic orchestral swell. Camera pushes from wide shot to extreme close-up of determined eyes. My Hero Academia meets Naruto visual intensity.`,
    tips:'Tham chiếu anime cụ thể calibrates level of dramatization. "Blurred background" tránh character inconsistency.' },

  { id:10, category:'ugc', title:'Aesthetic Morning Coffee Vlog', difficulty:'beginner', duration:'8s', resolution:'1080p vertical',
    tags:['vlog','lifestyle','cozy','asmr'],
    prompt:`Aesthetic morning routine vlog. Handheld camera, slightly shaky authentic feel. Close-up: coffee pouring into white ceramic mug, steam rising slowly. Window light from the side. Beige linen tablecloth. Small plant in corner. Natural ambient audio: coffee pour, distant birds. Golden hour grain filter. Subtitle overlay: "morning things ☕" in minimal font. Vertical 9:16 format for TikTok/Reels.`,
    tips:'Chỉ định vertical format (9:16) cho social. "Slightly shaky" tạo cảm giác authentic thay vì AI.' },

  { id:11, category:'ugc', title:'Satisfying Mango ASMR Macro', difficulty:'beginner', duration:'6s', resolution:'4K',
    tags:['food','asmr','macro','satisfying'],
    prompt:`Satisfying ASMR food macro shot. Extreme close-up: knife slices through a perfectly ripe mango in slow motion. Juice sprays in ultra-slow-mo (240fps equivalent). Sound design: crisp clean cut, juice dripping on marble. Side profile angle, slightly elevated. White marble cutting board. Bright diffused natural lighting. No hands visible — floating knife effect. Pristine audio-visual synchronization.`,
    tips:'ASMR cần mô tả âm thanh chi tiết — Seedance 2.0 tạo native audio. "No hands visible" trick tốt.' },

  { id:12, category:'ugc', title:'Multi-City Travel Reel', difficulty:'intermediate', duration:'12s', resolution:'1080p',
    tags:['travel','montage','adventure'],
    prompt:`Dynamic travel highlight montage. Quick-cut: morning mist over Kyoto temple → Bangkok street food vendor → Santorini sunset cliffs → Tokyo crossing at night. Each shot 2-3 seconds. Authentic handheld camera movement. Upbeat electronic travel music with natural sound bleeding between cuts. City name text overlays appear briefly in minimal sans-serif. Golden warm tones unified throughout.`,
    tips:'Multimodal prompt: combine @reference_video để maintain camera aesthetic across locations.' },

  { id:13, category:'ugc', title:'POV Gym Motivation', difficulty:'beginner', duration:'8s', resolution:'1080p vertical',
    tags:['fitness','pov','motivation'],
    prompt:`First-person POV gym motivation clip. Looking down at hands gripping barbell. The lift — screen shakes with exertion impact. Rise to see mirror reflection: packed gym behind, sweat catching gym lighting. Hard cut to finish: set complete, deep exhale visible. Energetic trap beat drops on the lift. Bold white text overlay: "No days off." Vertical format. Intense motivational energy.`,
    tips:'Sync beat drop với action chính. POV angle creates high engagement trên social platforms.' },

  { id:14, category:'brand', title:'Luxury Watch Hero Shot', difficulty:'intermediate', duration:'15s', resolution:'4K',
    tags:['luxury','product','commercial'],
    prompt:`Premium luxury watch commercial. Watch rotates slowly on black velvet surface. Precision lighting rakes across case revealing brushed and polished metal contrast. Close-up: date complication clicks over at midnight. Caseback revealed through sapphire crystal showing movement. Sound: pristine mechanical ticking. No narration — minimalist string quartet only. Patek Philippe tier restraint and quality.`,
    tips:'Luxury = restraint. Less narration, more visual. Cho phép âm thanh cơ khí làm phần lớn công việc.' },

  { id:15, category:'brand', title:'Mobile App Feature Ad', difficulty:'beginner', duration:'9s', resolution:'1080p',
    tags:['tech','app','cta'],
    prompt:`Clean mobile app advertisement. Bright minimal aesthetic. Phone screen animates showing app interface. Finger taps through key features with smooth UI transitions. Text overlays appear sequentially: "Track everything" → "Stay organized" → "Download free." Upbeat pop music. White background. Final frame: App Store download button pulses gently. Timing: 3s per feature beat.`,
    tips:'Chỉ định timing cụ thể (3s per beat) giúp Seedance structure video đúng nhịp narrative.' },

  { id:16, category:'brand', title:'Skincare Brand Story', difficulty:'intermediate', duration:'15s', resolution:'1080p',
    tags:['beauty','skincare','narrative'],
    prompt:`Clean beauty narrative. Split screen: left — woman applying serum in morning light with intentional care; right — time-lapse of skin texture improving over 90 days. Warm peachy tones throughout. Soft focus on product flat lay: amber glass bottles on marble. Text: "90 days. Real results." Science-backed but human brand voice. Calming ambient piano. No before/after shock contrast — subtle and honest.`,
    tips:'Split screen: mô tả rõ left/right content riêng biệt. Seedance handles composite shots rất tốt.' },

  { id:17, category:'brand', title:'Artisan Bread 6-Second Bumper', difficulty:'beginner', duration:'6s', resolution:'1080p',
    tags:['food','bumper','fast'],
    prompt:`6-second YouTube bumper ad for artisan bread. Extreme slow motion: sourdough loaf pulled from stone oven. Steam billows dramatically. Bread torn open revealing open crumb structure in perfect detail. Butter placed on warm surface melts on contact. Sound: crisp crust crack, sizzle. Final frame: minimal logo on cream background. Tagline: "Real bread. Real time." Warm earthy amber tones.`,
    tips:'Bumper 6s: impact bắt buộc ngay giây đầu. Không có thời gian build-up. Lead với most beautiful shot.' },

  { id:18, category:'music', title:'R&B Studio Performance', difficulty:'intermediate', duration:'10s', resolution:'1080p',
    tags:['rnb','performance','intimate'],
    prompt:`Intimate R&B music video performance. Artist (30s, natural hair, silk outfit) in darkened studio. Single spotlight from above. Slow camera push from medium to close-up during emotional bridge. Ground-level fog creates atmosphere. Mirrors create infinite reflections in background. Lip-sync precisely aligned to audio. Color: deep burgundy and gold. @audio reference for voice track phoneme synchronization.`,
    tips:'Dùng @audio reference cho lip-sync — Seedance 2.0 hỗ trợ phoneme-level sync trong 8+ ngôn ngữ.' },

  { id:19, category:'music', title:'EDM Festival Drop', difficulty:'beginner', duration:'8s', resolution:'1080p vertical',
    tags:['edm','festival','energy'],
    prompt:`Electronic festival crowd sequence. Build-up: silhouetted crowd in anticipation, hands raised, breath visible. Beat drops — pyrotechnics ignite, lasers scan crowd, confetti explosion. Camera sweeps from crowd level to aerial in one continuous motion. Strobes sync to kick drum. Euphoric transcendent energy. Heavy bass. @audio for beat-accurate visual sync. Vertical format.`,
    tips:'@audio bắt buộc cho beat sync. Mô tả cụ thể events (drop, build) để Seedance sync đúng.' },

  { id:20, category:'music', title:'K-Pop Concept MV', difficulty:'advanced', duration:'12s', resolution:'4K',
    tags:['kpop','concept','choreography'],
    prompt:`High-production K-pop MV concept. Main dancer (short black hair, structured white suit with gold details) in vast white marble hall with classical columns. Choreography: sharp contemporary dance break, synchronized backup dancers. Slow-motion at peak poses, real-time for combo sequences. Gold and white confetti. Hyper-produced magazine-perfect three-point lighting. Multiple angle cuts synced to music.`,
    tips:'K-pop aesthetic sangat specific. Mô tả costume màu + vật liệu chi tiết để giữ character consistency.' },

  { id:21, category:'film', title:'2AM Phone Call Drama', difficulty:'advanced', duration:'15s', resolution:'1080p',
    tags:['drama','emotional','dialogue'],
    prompt:`Short film scene. Interior: small apartment, 2am. Man in his 40s, unshaven, sits by rain-streaked window holding phone. Extreme close-up: thumb hovers over call button — hesitates. Brief memory flash: a woman laughing at a dinner table. Back to present. He dials. It rings. Voicemail. His expression breaks slowly. A single tear. He does not leave a message. Sets phone down. Looks out. Score: silence — only rain and breath.`,
    tips:'"No score" là kỹ thuật mạnh — restraint creates space for emotion. Mô tả điều KHÔNG xảy ra cũng quan trọng.' },

  { id:22, category:'film', title:'Sci-Fi First Contact Wonder', difficulty:'intermediate', duration:'15s', resolution:'4K',
    tags:['sci-fi','wonder','emotional'],
    prompt:`Science fiction short: first alien contact in a wheat field at night. Farmer in his 60s, weathered face, looks up at descending light — not threatening, awe-inspiring. Light reflects in his glasses. Wheat bows outward from landing pressure wave. He takes one step forward. Then another. A sound: not language but pure feeling. His expression: tears from overwhelming wonder. Spielberg visual grammar. Williams-inspired score emerges from silence.`,
    tips:'Tham chiếu "Spielberg visual grammar" — AI hiểu directorial style cụ thể. Less is more trong sci-fi wonder.' },

  { id:23, category:'film', title:'Heist Tension Micro-Sequence', difficulty:'intermediate', duration:'12s', resolution:'1080p',
    tags:['thriller','heist','tension'],
    prompt:`Heist thriller tension sequence. Rapid extreme close-ups: hands picking a lock, screen clock showing 10 seconds remaining. Sweat on brow. Security camera rotating. Ear pressed to door. Heartbeat audio intensifies. Cut rhythm accelerates with the clock. Guard footsteps sound closer. Final second — lock clicks open as guard rounds corner. They hide behind the door. Breathing stops. Hans Zimmer percussion/strings.`,
    tips:'Tension = pacing + sound. Mô tả nhịp cut cụ thể ("accelerates") để Seedance match rhythm.' },

  { id:24, category:'explainer', title:'Blockchain Technology 3D', difficulty:'intermediate', duration:'15s', resolution:'1080p',
    tags:['tech','blockchain','3d'],
    prompt:`Clean 3D animated blockchain explainer. Begin: single glowing cube labeled "Block." Camera pulls back to reveal chain extending to horizon. New block animates being added with transaction data flowing as light particles. An attempt to alter one block: red warning, entire chain highlights. Network of nodes shown as interconnected spheres validating. Flat minimal design, white background, blue/teal palette. Clear narration pacing with visual beat matching.`,
    tips:'Explainer: clear visual hierarchy bắt buộc. Mỗi concept nên có 3-4 giây để người xem tiêu hóa.' },

  { id:25, category:'explainer', title:'Human Heart Blood Flow', difficulty:'beginner', duration:'15s', resolution:'1080p',
    tags:['medical','anatomy','educational'],
    prompt:`Medical education animation. Stylized but anatomically accurate human heart, translucent outer layer visible. Blood flow as animated particles: deoxygenated blue enters right side, pumps to expanding lungs, returns as red oxygenated blood, pumped to body. Labels appear sequentially: "Right atrium" → "Right ventricle" → "Pulmonary artery." Heart rotates gently. Clean white background. Neutral medical palette. Calm, clear narration.`,
    tips:'"Stylized but anatomically accurate" — balance giữa đẹp và đúng là key cho medical content.' },

  { id:26, category:'explainer', title:'Climate Change Data Story', difficulty:'intermediate', duration:'15s', resolution:'1080p',
    tags:['data','environment','documentary'],
    prompt:`Data-driven climate explainer. Open on globe with temperature overlay map, colors shifting blue to amber/red across decades. Animated CO2 counter rises. Split to real-world sequences: glaciers retreating in time-lapse, weather events intensifying. Counter overlay: "+1.2°C global average." Authoritative but accessible tone — factual, not alarmist. Motion graphics intercut with documentary-style footage. Clean sans-serif data labels.`,
    tips:'Data viz + documentary footage combo sangat powerful untuk explainer. Keep tone factual, không alarmist.' },

  { id:27, category:'game', title:'Fantasy RPG Opening Cinematic', difficulty:'intermediate', duration:'15s', resolution:'4K',
    tags:['fantasy','rpg','epic'],
    prompt:`AAA quality fantasy RPG opening cinematic. Ancient ruined city reclaimed by jungle vines. Camera descends through mist revealing monumental scale. A lone warrior in battle-worn armor stands at collapsed city gates, sword drawn. Dragon silhouette crosses the moon. Latin choir rises, war drums explode. Title card: "THE FORGOTTEN KINGDOM." Fade to black. Unreal Engine 5 aesthetic: hyperrealistic foliage, volumetric atmospheric scattering.`,
    tips:'Mô tả target engine (UE5) giúp Seedance calibrate rendering quality. Latin choir = instant epic feel.' },

  { id:28, category:'game', title:'Battle Royale Storm Sequence', difficulty:'beginner', duration:'12s', resolution:'1080p',
    tags:['battle-royale','action','storm'],
    prompt:`Battle royale game trailer cinematic. Aerial view: blue storm wall closing on final circle. Inside — 5 varied player characters sprint through destroyed urban environment. Gunfire exchanges, explosions. One player reaches high ground, victory pose on rooftop. Storm closes. Game UI overlay: "1 remaining." Player count ticks down to 1. Electronic trap/war music climax synchronized to final moment.`,
    tips:'Game UI elements (player count) có thể được tích hợp vào Seedance video rất naturally.' },

  { id:29, category:'game', title:'Cyberpunk City Parkour Chase', difficulty:'intermediate', duration:'15s', resolution:'4K',
    tags:['cyberpunk','chase','neon'],
    prompt:`Cyberpunk city chase cinematic. First-person POV transitions to third-person: protagonist with cybernetic arm parkours across neon megacity rooftops at night. Police drones give chase, searchlights scanning rain. Slow-motion at peak building jump — city depth revealed kilometers below. Landing on rain-slicked rooftop, gasps for breath. Megacity skyline: neon advertisements, flying cars, vertical slums. Blade Runner meets Mirror's Edge.`,
    tips:'Hybrid 1st/3rd person transition adalah advanced technique — mô tả rõ timing transition point.' },

  { id:30, category:'game', title:'Horror Game Atmosphere Build', difficulty:'advanced', duration:'15s', resolution:'1080p',
    tags:['horror','tension','atmosphere'],
    prompt:`Survival horror game cinematic. First-person: player explores abandoned hospital corridor. Flashlight beam cuts through thick dust and darkness. Something moves at corridor end — blinks out when light hits it. Heartbeat audio rises. Static crackle. A child's laughter echoes from nowhere. Push toward a door. Reach for the handle — it opens from inside. Hard cut to black. Silence. Studio logo appears quietly. No jump scare — the implication is the horror.`,
    tips:'"No jump scare payoff" = restraint creates superior horror. Mô tả điều KHÔNG xảy ra là kỹ thuật mạnh.' },
];

PROMPTS.forEach(p => { const c = CATS.find(c=>c.id===p.category); if(c) p.color = c.color; });

const TOOLS = [
  { id:'dreamina', name:'Dreamina', sub:'CapCut · ByteDance', url:'https://dreamina.capcut.com', badge:'Cho người mới', badgeColor:'#34d399',
    region:'🌏 Quốc tế', free:'Có (hàng ngày)', quality:'1080p', icon:'🌊',
    pros:['Giao diện tiếng Anh, thân thiện','Không cần VPN hay tài khoản TQ','Bản free hàng ngày rộng rãi','Tích hợp CapCut cho edit'],
    cons:['Resolution free giới hạn','Queue dài lúc cao điểm'],
    note:'Điểm vào lý tưởng nhất cho người dùng quốc tế. Cùng model Seedance 2.0 nhưng giao diện thân thiện hơn.' },

  { id:'jimeng', name:'Jimeng AI', sub:'即梦 · ByteDance Official', url:'https://jimeng.jianying.com', badge:'Full Feature', badgeColor:'#d4972a',
    region:'🇨🇳 Cần tài khoản TQ', free:'7 ngày (1 RMB)', quality:'4K', icon:'⚡',
    pros:['Full quad-modal input','Output 4K cao nhất','Update feature sớm nhất','Real-person lip-sync'],
    cons:['Cần Douyin/TikTok TQ account','Cần VPN tốt từ ngoài TQ','Giao diện tiếng Trung'],
    note:'Nền tảng gốc. 69 RMB/tháng (~9.5 USD). Feature đầy đủ nhất, nhưng cần setup phức tạp hơn.' },

  { id:'wavespeed', name:'WaveSpeed AI', sub:'API + Web Interface', url:'https://wavespeed.ai', badge:'Developer', badgeColor:'#60a5fa',
    region:'🌏 Quốc tế', free:'Trial credits', quality:'1080p–4K', icon:'🚀',
    pros:['REST API đầy đủ với docs tốt','Batch generation pipeline','Webhook + async support','Throughput cao'],
    cons:['Cần kỹ năng lập trình','Pricing theo token/minute'],
    note:'Tốt nhất cho devs tích hợp vào sản phẩm. Supports automation và bulk video generation workflows.' },

  { id:'replicate', name:'Replicate', sub:'Open AI Platform', url:'https://replicate.com', badge:'Flexible', badgeColor:'#a78bfa',
    region:'🌏 Quốc tế', free:'Pay-per-use', quality:'1080p', icon:'🔧',
    pros:['Không cần subscription','Python & Node SDK','Prototype nhanh','Community models'],
    cons:['Giá cao hơn ở production scale','Model updates sau official'],
    note:'Pay-as-you-go. Ideal để experiment và prototype trước khi commit vào một platform.' },
];

const GUIDE = [
  { id:0, emoji:'🖥️', title:'Chọn nền tảng', short:'Tìm công cụ phù hợp',
    content: {
      intro: 'Seedance 2.0 có thể truy cập qua nhiều nền tảng khác nhau. Lựa chọn phụ thuộc vào 3 yếu tố: vị trí địa lý, ngân sách, và mức độ kỹ thuật.',
      steps:[
        { title:'Người mới & quốc tế', body:'→ Bắt đầu với Dreamina (dreamina.capcut.com). Miễn phí, tiếng Anh, không cần VPN.' },
        { title:'Muốn full features', body:'→ Jimeng AI nếu bạn có hoặc có thể tạo tài khoản Douyin. Cần VPN tốt.' },
        { title:'Developer/Builder', body:'→ WaveSpeed AI hoặc Replicate nếu bạn muốn tích hợp API vào sản phẩm.' },
      ],
      tip:'💡 Gợi ý: Bắt đầu Dreamina → làm quen với model → chuyển sang Jimeng nếu cần full feature.'
    }
  },
  { id:1, emoji:'👤', title:'Tạo tài khoản', short:'Đăng ký & thiết lập',
    content: {
      intro: 'Mỗi nền tảng có quy trình đăng ký khác nhau. Dưới đây là hướng dẫn cho từng platform.',
      steps:[
        { title:'Dreamina', body:'Truy cập dreamina.capcut.com → Sign up with Google/Email → Xác nhận email → Vào dashboard. Free plan có ~10 credits/ngày.' },
        { title:'Jimeng AI', body:'Cần tài khoản Douyin (TikTok TQ). Tải app Douyin → Đăng ký số điện thoại TQ hoặc dùng dịch vụ SMS ảo → Link vào jimeng.jianying.com.' },
        { title:'WaveSpeed / Replicate', body:'Sign up bằng GitHub/Email → Add credit card → Get API key từ Settings → Đọc docs để hiểu endpoint.' },
      ],
      tip:'💡 Dreamina free plan đủ để học và thử. Upgrade chỉ khi cần 4K hoặc batch generation.'
    }
  },
  { id:2, emoji:'📐', title:'Cấu trúc prompt', short:'Học xây dựng prompt',
    content: {
      intro: 'Một prompt Seedance 2.0 hiệu quả gồm 5 thành phần theo thứ tự quan trọng từ cao đến thấp:',
      steps:[
        { title:'① Mô tả cảnh (bắt buộc)', body:'"A lone rider on horseback races across a mountain plain during golden hour." — AI, nhân vật, bối cảnh, hành động.' },
        { title:'② Camera movement', body:'"Camera starts ground level tracking alongside, then sweeps up in a dramatic crane shot." — dolly, zoom, orbit, track, crane, aerial.' },
        { title:'③ Ánh sáng & màu sắc', body:'"Warm amber lens flare, shallow depth of field, cold blue desaturated palette." — mood và aesthetic của video.' },
        { title:'④ Âm thanh & nhạc', body:'"Orchestral score swells. Natural ambient audio. Jazz bleeds from unseen bar." — Seedance tạo native audio.' },
        { title:'⑤ Style reference', body:'"Shot on ARRI ALEXA. Christopher Nolan aesthetic. BBC Planet Earth style." — AI nhận diện director/show/film references.' },
      ],
      tip:'💡 Giữ prompt dưới 200 từ. Quá dài không phải lúc nào cũng tốt hơn — specificity > length.'
    }
  },
  { id:3, emoji:'🎬', title:'Video đầu tiên', short:'Thực hành với prompt mẫu',
    content: {
      intro: 'Làm theo các bước này để tạo video đầu tiên. Chọn một prompt "Cơ bản" từ thư viện để bắt đầu.',
      steps:[
        { title:'Bước 1 — Chọn prompt', body:'Lọc theo mức "Cơ bản" trong thư viện. Copy prompt "Morning Coffee Vlog" hoặc "Underwater Jellyfish" — những prompt này có tỷ lệ thành công cao.' },
        { title:'Bước 2 — Cài đặt tham số', body:'Duration: bắt đầu với 5-8s. Resolution: 1080p trước. Aspect ratio: 16:9 cho landscape, 9:16 cho mobile/social.' },
        { title:'Bước 3 — Generate & đánh giá', body:'Chạy 2-3 lần với cùng prompt — kết quả sẽ khác nhau mỗi lần. Chọn output tốt nhất. Ghi chú element nào hoạt động tốt.' },
        { title:'Bước 4 — Iterate', body:'Thay đổi 1 element mỗi lần. Không thay đổi quá nhiều cùng lúc — bạn sẽ không biết cái gì tạo ra sự khác biệt.' },
      ],
      tip:'💡 Quy tắc vàng: Generate → Evaluate → Tweak → Generate. Không expect perfect từ lần đầu tiên.'
    }
  },
  { id:4, emoji:'⚡', title:'Kỹ thuật nâng cao', short:'Multimodal & advanced workflows',
    content: {
      intro: 'Seedance 2.0 là model quad-modal đầu tiên — có thể nhận đồng thời text + image + video + audio. Đây là sức mạnh thực sự.',
      steps:[
        { title:'@Reference syntax (Character consistency)', body:'Upload ảnh nhân vật → dùng "@Image1 as character" trong prompt. Seedance giữ appearance consistent qua nhiều shots khác nhau.' },
        { title:'Audio synchronization', body:'"@Audio1 for beat sync" — upload audio file, Seedance sync visual cuts với beat. Hỗ trợ lip-sync phoneme-level trong 8+ ngôn ngữ.' },
        { title:'Video style transfer', body:'"@Video1 for camera movement style" — upload reference video, AI replicate camera movement pattern trong output mới của bạn.' },
        { title:'Multi-shot sequences', body:'Mô tả nhiều shots trong một prompt: "Shot 1: close-up. Shot 2: wide. Shot 3: aerial." Seedance tự động tạo transitions phù hợp.' },
      ],
      tip:'💡 Tối đa 12 assets/generation: 9 images + 3 videos + 3 audio files. Sử dụng @reference syntax cho từng asset.'
    }
  },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function Badge({ children, color='#d4972a' }) {
  return (
    <span style={{ fontSize:11, fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase',
      background:`${color}20`, color, border:`1px solid ${color}40`,
      padding:'2px 8px', borderRadius:4, whiteSpace:'nowrap' }}>
      {children}
    </span>
  );
}

function Pill({ children, color='#6f6d80' }) {
  return (
    <span style={{ fontSize:11, color, background:'rgba(255,255,255,0.05)',
      border:`1px solid rgba(255,255,255,0.09)`, padding:'2px 8px', borderRadius:4 }}>
      {children}
    </span>
  );
}

// ─── PROMPT CARD ──────────────────────────────────────────────────────────────

function PromptCard({ p, onClick, isSelected }) {
  const cat = CATS.find(c=>c.id===p.category);
  return (
    <div onClick={()=>onClick(p)}
      style={{ background: isSelected ? T.bgHover : T.bgCard,
        border:`1px solid ${isSelected ? T.accentBorder : T.border}`,
        borderRadius:12, padding:'16px', cursor:'pointer', transition:'all 0.15s',
        display:'flex', flexDirection:'column', gap:10 }}
      onMouseEnter={e=>{ if(!isSelected) e.currentTarget.style.background=T.bgHover; e.currentTarget.style.borderColor='rgba(255,255,255,0.13)'; }}
      onMouseLeave={e=>{ if(!isSelected) { e.currentTarget.style.background=T.bgCard; e.currentTarget.style.borderColor=isSelected?T.accentBorder:T.border; } }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:16 }}>{cat?.icon}</span>
          <span style={{ fontSize:13, color: p.color || T.accent, fontWeight:500 }}>{cat?.label}</span>
        </div>
        <Badge color={DIFF_COLOR[p.difficulty]}>{DIFFICULTY[p.difficulty]}</Badge>
      </div>
      <div style={{ fontSize:15, fontWeight:600, color:T.text, lineHeight:'1.4' }}>{p.title}</div>
      <div style={{ fontSize:13, color:T.muted, lineHeight:'1.6',
        display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
        {p.prompt}
      </div>
      <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:2 }}>
        {p.tags.slice(0,3).map(t=><Pill key={t}>{t}</Pill>)}
      </div>
      <div style={{ display:'flex', gap:12, alignItems:'center', marginTop:2 }}>
        <span style={{ fontSize:12, color:T.dim }}>⏱ {p.duration}</span>
        <span style={{ fontSize:12, color:T.dim }}>📺 {p.resolution}</span>
      </div>
    </div>
  );
}

// ─── PROMPT DETAIL ────────────────────────────────────────────────────────────

function PromptDetail({ p, onClose }) {
  const [copied, setCopied] = useState(false);
  const cat = CATS.find(c=>c.id===p.category);
  const copyPrompt = () => {
    navigator.clipboard.writeText(p.prompt);
    setCopied(true);
    setTimeout(()=>setCopied(false), 2000);
  };

  return (
    <div style={{ background:T.bgCard, border:`1px solid ${T.border}`,
      borderRadius:16, padding:'24px', display:'flex', flexDirection:'column', gap:20,
      position:'sticky', top:20 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <span style={{ fontSize:20 }}>{cat?.icon}</span>
          <span style={{ fontSize:13, color:p.color||T.accent }}>{cat?.label}</span>
        </div>
        <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer',
          color:T.muted, display:'flex', alignItems:'center', padding:4 }}>
          <X size={16} />
        </button>
      </div>

      <div>
        <div style={{ fontSize:19, fontWeight:700, color:T.text, marginBottom:8 }}>{p.title}</div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <Badge color={DIFF_COLOR[p.difficulty]}>{DIFFICULTY[p.difficulty]}</Badge>
          <Pill>⏱ {p.duration}</Pill>
          <Pill>📺 {p.resolution}</Pill>
          {p.tags.map(t=><Pill key={t}>{t}</Pill>)}
        </div>
      </div>

      <div>
        <div style={{ fontSize:12, fontWeight:600, color:T.muted, textTransform:'uppercase',
          letterSpacing:'0.08em', marginBottom:10 }}>Prompt</div>
        <div style={{ background:'rgba(0,0,0,0.3)', border:`1px solid ${T.border}`,
          borderRadius:10, padding:'16px', position:'relative' }}>
          <div style={{ fontSize:14, color:'#c8c4d8', lineHeight:'1.8', whiteSpace:'pre-wrap' }}>
            {p.prompt}
          </div>
          <button onClick={copyPrompt}
            style={{ position:'absolute', top:12, right:12, background:copied?'rgba(52,211,153,0.15)':T.accentDim,
              border:`1px solid ${copied?'rgba(52,211,153,0.4)':T.accentBorder}`,
              borderRadius:8, padding:'6px 12px', cursor:'pointer', display:'flex', alignItems:'center',
              gap:6, fontSize:12, color:copied?T.success:T.accent, fontWeight:600, transition:'all 0.2s' }}>
            {copied ? <><Check size={13}/> Copied!</> : <><Copy size={13}/> Copy</>}
          </button>
        </div>
      </div>

      <div style={{ background:'rgba(212,151,42,0.07)', border:`1px solid ${T.accentBorder}`,
        borderRadius:10, padding:'14px' }}>
        <div style={{ fontSize:12, fontWeight:600, color:T.accent, marginBottom:6, textTransform:'uppercase', letterSpacing:'0.08em' }}>
          💡 Tips & Best Practices
        </div>
        <div style={{ fontSize:13, color:'#c4a96a', lineHeight:'1.7' }}>{p.tips}</div>
      </div>

      <div style={{ background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'12px' }}>
        <div style={{ fontSize:12, color:T.muted, marginBottom:8 }}>Gợi ý nền tảng</div>
        <div style={{ fontSize:13, color:T.text }}>
          {p.difficulty === 'beginner' && '✅ Phù hợp với Dreamina (free) hoặc Jimeng AI'}
          {p.difficulty === 'intermediate' && '✅ Dreamina Pro hoặc Jimeng AI. WaveSpeed cho batch.'}
          {p.difficulty === 'advanced' && '⚡ Jimeng AI (full feature) hoặc WaveSpeed API cho control tốt nhất.'}
        </div>
      </div>
    </div>
  );
}

// ─── LIBRARY SECTION ──────────────────────────────────────────────────────────

function LibrarySection() {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [activeDiff, setActiveDiff] = useState('all');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(()=>{
    return PROMPTS.filter(p=>{
      const q = search.toLowerCase();
      const matchSearch = !q || p.title.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q) || p.tags.some(t=>t.includes(q));
      const matchCat = activeCat==='all' || p.category===activeCat;
      const matchDiff = activeDiff==='all' || p.difficulty===activeDiff;
      return matchSearch && matchCat && matchDiff;
    });
  }, [search, activeCat, activeDiff]);

  const catCounts = useMemo(()=>{
    const m = {}; CATS.forEach(c=>{ m[c.id]=c.id==='all'?PROMPTS.length:PROMPTS.filter(p=>p.category===c.id).length; });
    return m;
  },[]);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20, height:'100%' }}>
      {/* Search + Filters */}
      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:T.muted }} />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm kiếm prompt..."
            style={{ width:'100%', background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:10,
              padding:'10px 12px 10px 36px', fontSize:14, color:T.text, outline:'none', boxSizing:'border-box' }} />
        </div>
        <select value={activeDiff} onChange={e=>setActiveDiff(e.target.value)}
          style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:10,
            padding:'10px 14px', fontSize:13, color:T.muted, outline:'none', cursor:'pointer' }}>
          <option value="all">Mọi cấp độ</option>
          <option value="beginner">Cơ bản</option>
          <option value="intermediate">Trung cấp</option>
          <option value="advanced">Nâng cao</option>
        </select>
      </div>

      {/* Category Pills */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        {CATS.map(c=>(
          <button key={c.id} onClick={()=>{ setActiveCat(c.id); setSelected(null); }}
            style={{ background: activeCat===c.id ? T.accentDim : 'rgba(255,255,255,0.04)',
              border:`1px solid ${activeCat===c.id ? T.accentBorder : T.border}`,
              borderRadius:20, padding:'6px 14px', cursor:'pointer', fontSize:13,
              color: activeCat===c.id ? T.accent : T.muted, display:'flex', alignItems:'center', gap:6,
              transition:'all 0.15s', whiteSpace:'nowrap' }}>
            <span>{c.icon}</span> {c.label}
            <span style={{ fontSize:11, color: activeCat===c.id ? T.accent : T.dim }}>
              {catCounts[c.id]}
            </span>
          </button>
        ))}
      </div>

      <div style={{ fontSize:13, color:T.dim }}>
        {filtered.length} prompt{filtered.length!==1?'s':''} tìm thấy
      </div>

      {/* Grid + Detail */}
      <div style={{ display:'flex', gap:20, alignItems:'flex-start', flex:1 }}>
        <div style={{ flex:1, display:'grid', gridTemplateColumns: selected ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))',
          gap:14, alignContent:'start', maxHeight:'calc(100vh - 300px)', overflowY:'auto',
          paddingRight:4 }}>
          {filtered.length === 0 ? (
            <div style={{ padding:'40px 20px', textAlign:'center', color:T.muted, gridColumn:'1/-1' }}>
              <div style={{ fontSize:32, marginBottom:12 }}>🔍</div>
              <div>Không tìm thấy prompt nào. Thử từ khóa khác.</div>
            </div>
          ) : filtered.map(p=>(
            <PromptCard key={p.id} p={p} onClick={setSelected} isSelected={selected?.id===p.id} />
          ))}
        </div>
        {selected && (
          <div style={{ width:360, flexShrink:0, maxHeight:'calc(100vh - 280px)', overflowY:'auto' }}>
            <PromptDetail p={selected} onClose={()=>setSelected(null)} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── GUIDE SECTION ────────────────────────────────────────────────────────────

function GuideSection() {
  const [step, setStep] = useState(0);
  const g = GUIDE[step];

  return (
    <div style={{ display:'flex', gap:24, alignItems:'flex-start' }}>
      {/* Step List */}
      <div style={{ width:220, flexShrink:0 }}>
        <div style={{ fontSize:13, fontWeight:600, color:T.muted, textTransform:'uppercase',
          letterSpacing:'0.08em', marginBottom:14 }}>Các bước</div>
        {GUIDE.map((s,i)=>(
          <button key={s.id} onClick={()=>setStep(i)}
            style={{ display:'flex', gap:12, alignItems:'center', width:'100%', textAlign:'left',
              background: step===i ? T.accentDim : 'none', border: step===i ? `1px solid ${T.accentBorder}` : '1px solid transparent',
              borderRadius:10, padding:'12px 14px', cursor:'pointer', marginBottom:6, transition:'all 0.15s' }}>
            <div style={{ width:28, height:28, borderRadius:'50%',
              background: i<step ? 'rgba(52,211,153,0.2)' : step===i ? T.accentDim : 'rgba(255,255,255,0.06)',
              border:`1px solid ${i<step ? 'rgba(52,211,153,0.5)' : step===i ? T.accentBorder : T.border}`,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:12, fontWeight:700, color: i<step ? T.success : step===i ? T.accent : T.dim,
              flexShrink:0 }}>
              {i<step ? '✓' : i+1}
            </div>
            <div>
              <div style={{ fontSize:13, fontWeight:600, color: step===i ? T.accent : i<step ? T.text : T.muted }}>{s.title}</div>
              <div style={{ fontSize:11, color:T.dim, marginTop:2 }}>{s.short}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <div style={{ flex:1, background:T.bgCard, border:`1px solid ${T.border}`,
        borderRadius:16, padding:'28px', display:'flex', flexDirection:'column', gap:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{ width:52, height:52, borderRadius:14, background:T.accentDim,
            border:`1px solid ${T.accentBorder}`, display:'flex', alignItems:'center',
            justifyContent:'center', fontSize:26 }}>{g.emoji}</div>
          <div>
            <div style={{ fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em',
              color:T.accent, marginBottom:4 }}>Bước {step+1} / {GUIDE.length}</div>
            <div style={{ fontSize:22, fontWeight:700, color:T.text }}>{g.title}</div>
          </div>
        </div>

        <div style={{ fontSize:15, color:'#a9a8b8', lineHeight:'1.75' }}>{g.content.intro}</div>

        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {g.content.steps.map((s,i)=>(
            <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${T.border}`,
              borderRadius:12, padding:'16px 20px', display:'flex', gap:14, alignItems:'flex-start' }}>
              <div style={{ width:26, height:26, borderRadius:8, background:T.accentDim,
                border:`1px solid ${T.accentBorder}`, display:'flex', alignItems:'center',
                justifyContent:'center', fontSize:12, fontWeight:700, color:T.accent, flexShrink:0 }}>
                {i+1}
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:700, color:T.text, marginBottom:4 }}>{s.title}</div>
                <div style={{ fontSize:13, color:T.muted, lineHeight:'1.7' }}>{s.body}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background:'rgba(212,151,42,0.08)', border:`1px solid rgba(212,151,42,0.3)`,
          borderRadius:10, padding:'14px 18px' }}>
          <div style={{ fontSize:13, color:'#c4a96a', lineHeight:'1.7' }}>{g.content.tip}</div>
        </div>

        <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
          <button onClick={()=>setStep(Math.max(0,step-1))} disabled={step===0}
            style={{ background:'rgba(255,255,255,0.05)', border:`1px solid ${T.border}`,
              borderRadius:10, padding:'10px 20px', cursor:step===0?'not-allowed':'pointer',
              fontSize:13, color:step===0?T.dim:T.muted, opacity:step===0?0.5:1 }}>
            ← Trước
          </button>
          {step < GUIDE.length-1 ? (
            <button onClick={()=>setStep(step+1)}
              style={{ background:T.accent, border:'none', borderRadius:10, padding:'10px 24px',
                cursor:'pointer', fontSize:13, fontWeight:700, color:'#1a0e00', display:'flex', alignItems:'center', gap:6 }}>
              Tiếp theo <ArrowRight size={14} />
            </button>
          ) : (
            <div style={{ fontSize:13, color:T.success, display:'flex', alignItems:'center', gap:6 }}>
              🎉 Hoàn thành hướng dẫn!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── TOOLS SECTION ────────────────────────────────────────────────────────────

function ToolsSection() {
  const [active, setActive] = useState('dreamina');
  const tool = TOOLS.find(t=>t.id===active);

  return (
    <div style={{ display:'flex', gap:20, alignItems:'flex-start' }}>
      {/* Tool Selector */}
      <div style={{ width:220, flexShrink:0, display:'flex', flexDirection:'column', gap:10 }}>
        <div style={{ fontSize:13, fontWeight:600, color:T.muted, textTransform:'uppercase',
          letterSpacing:'0.08em', marginBottom:4 }}>Nền tảng</div>
        {TOOLS.map(t=>(
          <button key={t.id} onClick={()=>setActive(t.id)}
            style={{ display:'flex', gap:12, alignItems:'center', width:'100%', textAlign:'left',
              background: active===t.id ? T.accentDim : T.bgCard,
              border:`1px solid ${active===t.id ? T.accentBorder : T.border}`,
              borderRadius:12, padding:'14px 16px', cursor:'pointer', transition:'all 0.15s' }}>
            <span style={{ fontSize:22 }}>{t.icon}</span>
            <div>
              <div style={{ fontSize:13, fontWeight:600, color: active===t.id ? T.accent : T.text }}>{t.name}</div>
              <div style={{ fontSize:11, color:T.dim }}>{t.region}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Tool Detail */}
      {tool && (
        <div style={{ flex:1, display:'flex', flexDirection:'column', gap:16 }}>
          <div style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:16, padding:'24px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                  <span style={{ fontSize:28 }}>{tool.icon}</span>
                  <div style={{ fontSize:22, fontWeight:700, color:T.text }}>{tool.name}</div>
                  <Badge color={tool.badgeColor}>{tool.badge}</Badge>
                </div>
                <div style={{ fontSize:13, color:T.muted }}>{tool.sub}</div>
              </div>
              <a href={tool.url} target="_blank" rel="noreferrer"
                style={{ background:T.accent, color:'#1a0e00', border:'none', borderRadius:10,
                  padding:'10px 18px', cursor:'pointer', fontSize:13, fontWeight:700,
                  display:'flex', alignItems:'center', gap:6, textDecoration:'none' }}>
                Truy cập <ExternalLink size={13} />
              </a>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:16 }}>
              {[['🌐 Khu vực', tool.region], ['🆓 Miễn phí', tool.free], ['📺 Chất lượng', tool.quality]].map(([k,v])=>(
                <div key={k} style={{ background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'12px' }}>
                  <div style={{ fontSize:11, color:T.dim, marginBottom:4 }}>{k}</div>
                  <div style={{ fontSize:13, color:T.text, fontWeight:600 }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ fontSize:14, color:'#a9a8b8', lineHeight:'1.75' }}>{tool.note}</div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div style={{ background:T.bgCard, border:`1px solid rgba(52,211,153,0.2)`, borderRadius:14, padding:'18px' }}>
              <div style={{ fontSize:12, fontWeight:700, color:T.success, textTransform:'uppercase',
                letterSpacing:'0.08em', marginBottom:12 }}>✅ Điểm mạnh</div>
              {tool.pros.map((p,i)=>(
                <div key={i} style={{ fontSize:13, color:'#a9c8a0', lineHeight:'1.7', marginBottom:6,
                  display:'flex', gap:8 }}>
                  <span style={{ color:T.success, marginTop:2 }}>•</span> {p}
                </div>
              ))}
            </div>
            <div style={{ background:T.bgCard, border:`1px solid rgba(248,113,113,0.2)`, borderRadius:14, padding:'18px' }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#f87171', textTransform:'uppercase',
                letterSpacing:'0.08em', marginBottom:12 }}>⚠️ Hạn chế</div>
              {tool.cons.map((c,i)=>(
                <div key={i} style={{ fontSize:13, color:'#c4a0a0', lineHeight:'1.7', marginBottom:6,
                  display:'flex', gap:8 }}>
                  <span style={{ color:'#f87171', marginTop:2 }}>•</span> {c}
                </div>
              ))}
            </div>
          </div>

          <div style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:14, padding:'18px' }}>
            <div style={{ fontSize:12, fontWeight:700, color:T.muted, textTransform:'uppercase',
              letterSpacing:'0.08em', marginBottom:12 }}>Tính năng hỗ trợ</div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {tool.features.map((f,i)=>(
                <span key={i} style={{ background:T.accentDim, border:`1px solid ${T.accentBorder}`,
                  borderRadius:8, padding:'6px 12px', fontSize:12, color:T.accent }}>
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── APP SHELL ────────────────────────────────────────────────────────────────

const NAV = [
  { id:'library', label:'Thư viện Prompt', icon:'🎬', desc:'30+ prompt theo thể loại' },
  { id:'guide',   label:'Hướng dẫn',       icon:'📖', desc:'Step-by-step từ đầu' },
  { id:'tools',   label:'Công cụ',         icon:'🛠️', desc:'So sánh 4 nền tảng' },
];

export default function App() {
  const [section, setSection] = useState('library');

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:T.bg, fontFamily:'"Inter", system-ui, sans-serif',
      color:T.text }}>

      {/* Sidebar */}
      <div style={{ width:240, background:T.sidebar, borderRight:`1px solid ${T.border}`,
        display:'flex', flexDirection:'column', padding:'24px 16px', flexShrink:0 }}>
        {/* Logo */}
        <div style={{ marginBottom:32 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:T.accentDim,
              border:`1px solid ${T.accentBorder}`, display:'flex', alignItems:'center',
              justifyContent:'center', fontSize:18 }}>🎬</div>
            <div>
              <div style={{ fontSize:15, fontWeight:800, color:T.text, letterSpacing:'-0.02em' }}>
                Seedance 2.0
              </div>
              <div style={{ fontSize:11, color:T.muted }}>Prompt Library</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <div style={{ display:'flex', flexDirection:'column', gap:4, flex:1 }}>
          <div style={{ fontSize:11, fontWeight:600, color:T.dim, textTransform:'uppercase',
            letterSpacing:'0.1em', marginBottom:8, paddingLeft:12 }}>Navigation</div>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>setSection(n.id)}
              style={{ display:'flex', gap:10, alignItems:'center', textAlign:'left',
                background: section===n.id ? T.accentDim : 'none',
                border:`1px solid ${section===n.id ? T.accentBorder : 'transparent'}`,
                borderRadius:10, padding:'10px 12px', cursor:'pointer', transition:'all 0.15s',
                width:'100%' }}
              onMouseEnter={e=>{ if(section!==n.id) e.currentTarget.style.background='rgba(255,255,255,0.04)'; }}
              onMouseLeave={e=>{ if(section!==n.id) e.currentTarget.style.background='none'; }}>
              <span style={{ fontSize:18 }}>{n.icon}</span>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color: section===n.id ? T.accent : T.text }}>{n.label}</div>
                <div style={{ fontSize:11, color:T.dim }}>{n.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Stats */}
        <div style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${T.border}`,
          borderRadius:12, padding:'14px 16px' }}>
          <div style={{ fontSize:11, color:T.dim, marginBottom:10 }}>Thống kê thư viện</div>
          {[['Tổng prompt', PROMPTS.length], ['Thể loại', CATS.length-1], ['Ngôn ngữ hỗ trợ', '16+']].map(([k,v])=>(
            <div key={k} style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ fontSize:12, color:T.muted }}>{k}</span>
              <span style={{ fontSize:12, fontWeight:700, color:T.accent }}>{v}</span>
            </div>
          ))}
        </div>

        {/* GitHub link */}
        <a href="https://github.com/YouMind-OpenLab/awesome-seedance-2-prompts"
          target="_blank" rel="noreferrer"
          style={{ display:'flex', alignItems:'center', gap:8, marginTop:12,
            background:'rgba(255,255,255,0.04)', border:`1px solid ${T.border}`,
            borderRadius:10, padding:'10px 12px', textDecoration:'none', cursor:'pointer' }}>
          <span style={{ fontSize:14 }}>📦</span>
          <span style={{ fontSize:12, color:T.muted }}>View on GitHub</span>
          <ExternalLink size={12} style={{ color:T.dim, marginLeft:'auto' }} />
        </a>
      </div>

      {/* Main */}
      <div style={{ flex:1, padding:'28px 32px', overflowY:'auto' }}>
        {/* Header */}
        <div style={{ marginBottom:28 }}>
          <div style={{ fontSize:26, fontWeight:800, color:T.text, letterSpacing:'-0.03em', marginBottom:6 }}>
            { section==='library' && '🎬 Thư viện Prompt' }
            { section==='guide'   && '📖 Hướng dẫn sử dụng' }
            { section==='tools'   && '🛠️ So sánh công cụ' }
          </div>
          <div style={{ fontSize:14, color:T.muted }}>
            { section==='library' && 'Tìm kiếm và copy prompts chuyên nghiệp cho Seedance 2.0 AI video generation' }
            { section==='guide'   && 'Từ người mới đến chuyên nghiệp — bước-theo-bước để tạo video AI đẳng cấp' }
            { section==='tools'   && 'So sánh 4 nền tảng truy cập Seedance 2.0 — chọn cái phù hợp với bạn' }
          </div>
        </div>

        { section==='library' && <LibrarySection /> }
        { section==='guide'   && <GuideSection /> }
        { section==='tools'   && <ToolsSection /> }
      </div>
    </div>
  );
}
