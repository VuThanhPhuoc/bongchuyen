/* ==========================================================================
   SPIKE LEGENDS - STORY EDITION (STRONGER SERVE CLEARANCE + INSTANT FAULT)
   ========================================================================== */

const safeText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; }; // Cập nhật text an toàn nếu phần tử tồn tại
const safeWidth = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`; }; // Cập nhật chiều rộng thanh % an toàn

const COURT = { // Thông số sân bóng chuyền 1880px cho các pha đập uy lực cao
  width: 1880, // Tổng chiều rộng thế giới game (px)
  leftLine: 90, // Vạch biên cuối sân trái
  rightLine: 1790, // Vạch biên cuối sân phải
  floorY: 615, // Cao độ mặt sàn
  netX: 940, // Trục giữa lưới
  netTopY: 425, // Đỉnh mép lưới
  attackOffset: 280, // Khoảng cách vạch 3m tính từ lưới
  gravity: 1580 // Trọng lực cơ bản giúp bóng cắm nhanh
};

const CHARACTER_ROSTER = [ // Danh sách VĐV có kiểu tóc & dáng người riêng
  { id: 'hinata', name: 'Hinata', rolePref: 'spiker', hair: '#f97316', eye: '#ea580c', hairStyle: 'spiky', scale: 0.94, base: { speed: 90, jump: 95, power: 84, control: 78 }, cost: 0 }, // Chủ công tóc gai cam
  { id: 'kage', name: 'Kage', rolePref: 'spiker', hair: '#1e293b', eye: '#38bdf8', hairStyle: 'sharp', scale: 1.04, base: { speed: 80, jump: 88, power: 96, control: 82 }, cost: 300 }, // Chủ công tóc sắc xanh băng
  { id: 'ren', name: 'Ren', rolePref: 'setter', hair: '#0284c7', eye: '#0ea5e9', hairStyle: 'swept', scale: 1.00, base: { speed: 84, jump: 82, power: 75, control: 96 }, cost: 0 }, // Chuyền hai tóc hất mượt
  { id: 'yuki', name: 'Yuki', rolePref: 'receiver', hair: '#facc15', eye: '#16a34a', hairStyle: 'messy', scale: 0.91, base: { speed: 94, jump: 78, power: 70, control: 95 }, cost: 0 }, // Libero tóc vàng lanh lợi
  { id: 'akira', name: 'Akira', rolePref: 'receiver', hair: '#94a3b8', eye: '#ef4444', hairStyle: 'tall', scale: 1.09, base: { speed: 74, jump: 92, power: 86, control: 84 }, cost: 400 }, // Chắn cao lớn tóc xám bạc
  { id: 'sora', name: 'Sora', rolePref: 'spiker', hair: '#a855f7', eye: '#c084fc', hairStyle: 'flow', scale: 1.01, base: { speed: 88, jump: 89, power: 89, control: 89 }, cost: 600 } // Át chủ bài tóc dài tím
];

const STORY_CHAPTERS = [ // 4 chương cốt truyện tuyến tính
  { ch: 1, title: 'Khởi Đầu Mùa Giải', enemyName: 'SEIJOH ACADEMY', jersey: '#0d9488', trim: '#f8fafc', members: ['ren', 'yuki', 'akira'], aiMult: 0.95, reward: 200 }, // Chương 1
  { ch: 2, title: 'Bức Tường Mèo Đen', enemyName: 'NEKOMA CATS', jersey: '#dc2626', trim: '#111827', members: ['yuki', 'ren', 'hinata'], aiMult: 1.05, reward: 300 }, // Chương 2
  { ch: 3, title: 'Đôi Cánh Cú Đêm', enemyName: 'FUKURODANI OWLS', jersey: '#eab308', trim: '#1e293b', members: ['kage', 'ren', 'akira'], aiMult: 1.15, reward: 450 }, // Chương 3
  { ch: 4, title: 'Chung Kết Quốc Gia', enemyName: 'SHIRATORIZAWA', jersey: '#7e22ce', trim: '#f8fafc', members: ['kage', 'sora', 'akira'], aiMult: 1.26, reward: 700 } // Chương 4
];

const SaveData = { // Lưu trữ tiến độ Story, sao, đội hình và nâng cấp
  state: { coins: 500, cleared: [], lineup: { spiker: 'hinata', setter: 'ren', receiver: 'yuki' }, unlocked: ['hinata', 'ren', 'yuki'], upgrades: {} }, // Dữ liệu mặc định
  load() { // Đọc save từ localStorage
    try { const raw = localStorage.getItem('spike_story_save'); if (raw) this.state = { ...this.state, ...JSON.parse(raw) }; } catch (e) {} // Bỏ qua lỗi đọc
    CHARACTER_ROSTER.forEach(c => { if (!this.state.upgrades[c.id]) this.state.upgrades[c.id] = { speed: 0, jump: 0, power: 0, control: 0 }; }); // Khởi tạo cấp nâng cấp
    this.syncUI(); // Đồng bộ UI
  },
  save() { // Lưu save vào localStorage
    try { localStorage.setItem('spike_story_save', JSON.stringify(this.state)); } catch (e) {} // Ghi an toàn
    this.syncUI(); // Đồng bộ UI
  },
  stats(charId) { // Tính chỉ số sau nâng cấp
    const c = CHARACTER_ROSTER.find(x => x.id === charId) || CHARACTER_ROSTER[0]; // Tìm nhân vật
    const u = this.state.upgrades[charId] || { speed: 0, jump: 0, power: 0, control: 0 }; // Cấp nâng cấp
    return { speed: c.base.speed + u.speed * 3, jump: c.base.jump + u.jump * 3, power: c.base.power + u.power * 3, control: c.base.control + u.control * 3 }; // Chỉ số cuối
  },
  syncUI() { // Cập nhật sao và tiến độ
    safeText('menu-coins', this.state.coins); // Số sao menu
    safeText('menu-progress', `${this.state.cleared.length}/${STORY_CHAPTERS.length} CHƯƠNG`); // Số chương đã qua
    document.querySelectorAll('.sync-coins').forEach(el => (el.textContent = this.state.coins)); // Đồng bộ các màn khác
  }
};

class PlayerEntity { // Thực thể VĐV với hệ vẽ nhân vật anime đường cong sinh động
  constructor(charId, side, role, x, jersey, trim = '#f8fafc', aiMult = 1) {
    this.charData = CHARACTER_ROSTER.find(c => c.id === charId) || CHARACTER_ROSTER[0]; // Thông tin nhân vật
    this.side = side; // 'left' hoặc 'right'
    this.role = role; // 'spiker', 'setter', 'receiver'
    this.jersey = jersey; // Màu áo đấu chính
    this.trim = trim; // Màu viền áo
    this.stats = side === 'left' ? SaveData.stats(charId) : { ...this.charData.base }; // Chỉ số
    this.aiMult = aiMult; // Hệ số AI
    this.x = x; this.y = COURT.floorY; this.vx = 0; this.vy = 0; // Tọa độ & vận tốc
    this.grounded = true; this.stamina = 100; // Chạm đất & thể lực
    this.spikeCharge = 0; this.isCharging = false; // Gồng đập
    this.anim = 'idle'; this.animTimer = 0; this.lock = 0; this.runCycle = 0; // Trạng thái hoạt ảnh
    this.aiTimer = 0; this.cd = 0; this.isControlled = false; // Timer AI, cooldown & cờ điều khiển
  }
  get isFrontRow() { return this.role === 'spiker' || this.role === 'setter'; } // Hàng trước được chắn
  get maxSpeed() { return (380 + (this.stats.speed - 70) * 6.0) * (this.side === 'right' ? this.aiMult : 1); } // Tốc độ chạy nhanh trên sân 1880px
  get jumpVel() { return -(700 + (this.stats.jump - 70) * 5.2); } // Lực bật nhảy
  setAnim(name, dur = 0) { if (this.lock > 0 && name !== 'spike' && name !== 'block') return; this.anim = name; this.animTimer = 0; if (dur > 0) this.lock = dur; } // Đổi dáng
  jump() { if (!this.grounded || this.stamina < 8) return; this.vy = this.jumpVel; this.grounded = false; this.stamina -= 8; this.setAnim('jump', 0.14); } // Nhảy
  update(dt, minX, maxX) { // Cập nhật vật lý và nhịp chạy
    this.animTimer += dt; if (this.lock > 0) this.lock -= dt; if (this.aiTimer > 0) this.aiTimer -= dt; if (this.cd > 0) this.cd -= dt; // Giảm timer
    if (this.grounded) this.stamina = Math.min(100, this.stamina + 18 * dt); // Hồi thể lực
    if (this.isCharging && !this.grounded) this.spikeCharge = Math.min(1, this.spikeCharge + dt * 2.2); // Gồng đập
    this.x = Math.max(minX, Math.min(maxX, this.x + this.vx * dt)); // Di chuyển trong biên
    if (!this.grounded) { // Đang bay
      this.vy += COURT.gravity * dt; this.y += this.vy * dt; // Trọng lực
      if (this.y >= COURT.floorY) { this.y = COURT.floorY; this.vy = 0; this.grounded = true; this.isCharging = false; this.spikeCharge = 0; this.setAnim('land', 0.16); } // Tiếp đất
    } else if (this.lock <= 0) { // Trên sân
      if (Math.abs(this.vx) > 15) { this.anim = 'run'; this.runCycle += dt * 17.5; } // Nhịp sải chân nhanh
      else this.anim = 'idle'; // Đứng thủ
    }
  }
  draw(ctx) { // Vẽ nhân vật anime sinh động bằng đường cong Bezier
    ctx.save(); ctx.translate(this.x, this.y); // Gốc tọa độ tại chân VĐV
    const heightScale = Math.max(0.32, 1 - (COURT.floorY - this.y) / 340); // Tỷ lệ bóng theo độ cao
    const shadowGrad = ctx.createRadialGradient(0, 3, 2, 0, 3, 30 * heightScale); // Gradient bóng đổ mềm
    shadowGrad.addColorStop(0, 'rgba(2,6,23,0.55)'); shadowGrad.addColorStop(1, 'rgba(2,6,23,0)'); // Mờ dần ra viền
    ctx.fillStyle = shadowGrad; ctx.beginPath(); ctx.ellipse(0, 3, 30 * heightScale, 7.5 * heightScale, 0, 0, Math.PI * 2); ctx.fill(); // Bóng dưới chân

    if (this.isControlled) { // Chỉ báo VĐV người chơi đang điều khiển
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(0, 3, 33, 9, 0, 0, Math.PI * 2); ctx.stroke(); // Vòng sáng dưới chân
      const bob = Math.sin(performance.now() * 0.009) * 4; // Nhịp nhấp nhô mũi tên
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(0, -116 + bob); ctx.quadraticCurveTo(-5, -125 + bob, -10, -130 + bob); ctx.lineTo(10, -130 + bob); ctx.quadraticCurveTo(5, -125 + bob, 0, -116 + bob); ctx.closePath(); ctx.fill(); // Mũi tên cong chỉ huy
    }

    const dir = this.side === 'left' ? 1 : -1; // Hướng quay mặt về phía lưới
    ctx.scale(dir * this.charData.scale, this.charData.scale); // Lật hướng và scale chiều cao

    let tilt = 0, bobY = 0, legA = -0.14, legB = 0.16, armA = -0.35, armB = 0.35; // Thông số tư thế khớp
    if (this.anim === 'idle') { bobY = Math.sin(this.animTimer * 4.2) * 2.2; legA = -0.18; legB = 0.22; armA = -0.45; armB = 0.25; } // Tư thế thủ linh hoạt
    else if (this.anim === 'run') { tilt = 0.24; bobY = -Math.abs(Math.sin(this.runCycle)) * 6.5; legA = Math.sin(this.runCycle) * 0.82; legB = -Math.sin(this.runCycle) * 0.82; armA = -Math.sin(this.runCycle) * 0.76; armB = Math.sin(this.runCycle) * 0.76; } // Sải bước chạy
    else if (this.anim === 'jump') { tilt = -0.12; bobY = -4; legA = 0.38; legB = -0.3; armA = -2.35; armB = -2.0; } // Vươn người bật nhảy
    else if (this.anim === 'land') { tilt = 0.3; bobY = 12; legA = -0.5; legB = 0.52; armA = 0.45; armB = 0.65; } // Nhún gối tiếp đất
    else if (this.anim === 'receive') { tilt = 0.45; bobY = 15; legA = -0.58; legB = 0.6; armA = -1.18; armB = -1.12; } // Hạ trọng tâm đỡ bước 1
    else if (this.anim === 'set') { tilt = -0.04; bobY = -2; legA = -0.15; legB = 0.18; armA = -2.75; armB = -2.65; } // Chuyền hai trên đầu
    else if (this.anim === 'spike') { tilt = this.animTimer < 0.1 ? -0.35 : 0.5; legA = -0.45; legB = 0.55; armA = 0.85; armB = this.animTimer < 0.08 ? -2.95 : -0.65; } // Vung tay đập bóng
    else if (this.anim === 'block') { tilt = 0.04; legA = 0.12; legB = -0.12; armA = -3.05; armB = -3.02; } // Giơ cao chắn lưới
    else if (this.anim === 'celebrate') { tilt = -0.08; bobY = -Math.abs(Math.sin(this.animTimer * 9)) * 15; armA = -2.95; armB = -2.95; } // Ăn mừng ghi điểm

    ctx.translate(0, bobY); // Áp dụng nhún người
    this.drawLeg(ctx, -5, -39, legA, true); // Chân sau
    this.drawLeg(ctx, 5, -39, legB, false); // Chân trước

    ctx.save(); ctx.translate(0, -39); ctx.rotate(tilt); // Xoay thân trên theo tư thế
    this.drawArm(ctx, -6, -31, armA, true); // Tay sau
    this.drawTorso(ctx); // Áo đấu ôm dáng & cổ V
    this.drawHead(ctx); // Đầu, mặt anime & tóc mái bay
    this.drawArm(ctx, 6, -31, armB, false); // Tay trước
    ctx.restore(); // Kết thúc thân trên

    ctx.restore(); // Kết thúc nhân vật
  }
  drawLeg(ctx, x, y, angle, isBack) { // Vẽ chân có cơ đùi, bắp chân và giày thể thao uốn cong
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); // Khớp hông
    ctx.fillStyle = isBack ? '#0f172a' : '#1e293b'; // Phân tầng đậm nhạt giữa 2 chân
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.bezierCurveTo(-9, 10, -7, 17, -4, 21); ctx.lineTo(5, 21); ctx.bezierCurveTo(8, 16, 9, 9, 7, 0); ctx.closePath(); ctx.fill(); // Quần đùi thể thao
    ctx.fillStyle = isBack ? '#e2c2b0' : '#f8d7c4'; // Da bắp chân
    ctx.beginPath(); ctx.moveTo(-4, 19); ctx.quadraticCurveTo(-6, 28, -3, 35); ctx.lineTo(4, 35); ctx.quadraticCurveTo(6, 27, 4, 19); ctx.closePath(); ctx.fill(); // Bắp chân thon
    ctx.fillStyle = '#f8fafc'; // Thân giày
    ctx.beginPath(); ctx.moveTo(-5, 33); ctx.quadraticCurveTo(2, 33, 12, 35); ctx.quadraticCurveTo(18, 37, 17, 41); ctx.lineTo(-5, 41); ctx.closePath(); ctx.fill(); // Giày có mũi vát
    ctx.fillStyle = this.charData.hair; ctx.beginPath(); ctx.moveTo(4, 36); ctx.quadraticCurveTo(11, 36, 16, 39); ctx.lineTo(6, 41); ctx.closePath(); ctx.fill(); // Sọc màu trên giày
    ctx.restore(); // Khôi phục khớp hông
  }
  drawArm(ctx, x, y, angle, isBack) { // Vẽ cánh tay có băng cổ tay và bàn tay thon
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); // Khớp vai
    ctx.fillStyle = isBack ? '#e2c2b0' : '#f8d7c4'; // Sắc da tay
    ctx.beginPath(); ctx.moveTo(-4.5, 0); ctx.bezierCurveTo(-6, 11, -5, 20, -3.5, 27); ctx.lineTo(3.5, 27); ctx.bezierCurveTo(5, 20, 6, 11, 4.5, 0); ctx.closePath(); ctx.fill(); // Cánh tay
    ctx.fillStyle = this.jersey; ctx.beginPath(); ctx.moveTo(-4.5, 21); ctx.quadraticCurveTo(0, 22, 4.5, 21); ctx.lineTo(4, 26); ctx.quadraticCurveTo(0, 27, -4, 26); ctx.closePath(); ctx.fill(); // Băng cổ tay
    ctx.restore(); // Khôi phục khớp vai
  }
  drawTorso(ctx) { // Vẽ áo đấu dáng thể thao có cổ chữ V và đường viền cong
    ctx.fillStyle = this.jersey; // Màu áo
    ctx.beginPath(); ctx.moveTo(-12, -37); ctx.bezierCurveTo(-15, -24, -13, -10, -11, 2); ctx.lineTo(11, 2); ctx.bezierCurveTo(13, -10, 15, -24, 12, -37); ctx.quadraticCurveTo(0, -33, -12, -37); ctx.closePath(); ctx.fill(); // Thân áo ôm dáng
    ctx.strokeStyle = this.trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, -21); ctx.quadraticCurveTo(0, -17, 12, -21); ctx.stroke(); // Dải viền ngực cong
    ctx.fillStyle = '#f8d7c4'; ctx.beginPath(); ctx.moveTo(-5, -36); ctx.lineTo(0, -29); ctx.lineTo(5, -36); ctx.closePath(); ctx.fill(); // Cổ áo chữ V
  }
  drawHead(ctx) { // Vẽ khuôn mặt anime cằm vát, mắt có chiều sâu và tóc mái nhiều lớp
    ctx.fillStyle = '#e2c2b0'; ctx.beginPath(); ctx.moveTo(-4, -36); ctx.lineTo(5, -36); ctx.lineTo(4, -44); ctx.lineTo(-4, -44); ctx.closePath(); ctx.fill(); // Cổ có bóng
    ctx.save(); ctx.translate(2, -57); // Gốc đầu
    ctx.fillStyle = '#f8d7c4'; // Da mặt
    ctx.beginPath(); ctx.moveTo(-12, -12); ctx.bezierCurveTo(-15, -2, -13, 8, -2, 15); ctx.quadraticCurveTo(3, 17, 8, 12); ctx.bezierCurveTo(14, 6, 15, -4, 11, -13); ctx.closePath(); ctx.fill(); // Khuôn mặt anime cằm thon
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(3, -1); ctx.quadraticCurveTo(8, -3, 12, 0); ctx.quadraticCurveTo(8, 4, 3, 2); ctx.closePath(); ctx.fill(); // Tròng trắng mắt
    ctx.fillStyle = this.charData.eye; ctx.beginPath(); ctx.moveTo(6, -1); ctx.quadraticCurveTo(9.5, -1, 10.5, 1.5); ctx.quadraticCurveTo(8, 3.5, 6, 2); ctx.closePath(); ctx.fill(); // Mống mắt anime
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(8.5, -0.5); ctx.lineTo(10.5, -0.5); ctx.lineTo(10.5, 1); ctx.lineTo(8.5, 1); ctx.closePath(); ctx.fill(); // Ánh sáng mắt
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(3, -5); ctx.quadraticCurveTo(8, -7, 12.5, -4.5); ctx.stroke(); // Lông mày sắc nét
    ctx.fillStyle = this.charData.hair; ctx.beginPath(); // Tóc mái & tóc gáy theo từng nhân vật
    if (this.charData.hairStyle === 'spiky') { // Tóc gai năng động
      ctx.moveTo(-15, 4); ctx.lineTo(-22, -7); ctx.lineTo(-12, -13); ctx.lineTo(-9, -25); ctx.lineTo(0, -18); ctx.lineTo(10, -25); ctx.lineTo(16, -12); ctx.lineTo(19, -2); ctx.quadraticCurveTo(8, -8, -4, -6);
    } else if (this.charData.hairStyle === 'sharp') { // Tóc sắc lạnh
      ctx.moveTo(-15, 6); ctx.lineTo(-16, -15); ctx.lineTo(-2, -21); ctx.lineTo(14, -17); ctx.lineTo(18, -3); ctx.lineTo(11, -1); ctx.lineTo(4, -9);
    } else if (this.charData.hairStyle === 'tall') { // Tóc dựng cao
      ctx.moveTo(-14, 5); ctx.lineTo(-13, -24); ctx.lineTo(0, -29); ctx.lineTo(14, -22); ctx.lineTo(16, -2); ctx.lineTo(5, -9);
    } else if (this.charData.hairStyle === 'flow') { // Tóc dài uốn
      ctx.moveTo(-16, 16); ctx.bezierCurveTo(-21, -2, -17, -20, 0, -21); ctx.bezierCurveTo(15, -20, 18, -6, 15, 5); ctx.lineTo(3, -8);
    } else { // Tóc hất/rối tự nhiên
      ctx.moveTo(-15, 5); ctx.bezierCurveTo(-18, -12, -6, -22, 10, -19); ctx.lineTo(17, -4); ctx.lineTo(7, -8); ctx.lineTo(-4, -5);
    }
    ctx.closePath(); ctx.fill(); // Tô lớp tóc
    ctx.restore(); // Kết thúc đầu
  }
}

class BallEntity { // Thực thể quả bóng chuyền
  constructor() { this.radius = 15; this.reset(370, 350); } // Khởi tạo
  reset(x, y) { this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.spin = 0; this.fire = false; this.lastTeam = null; this.lastPlayer = null; this.touches = 0; this.afterBlock = false; this.isServeTouch = false; this.serveSide = null; this.serveClearedNet = false; this.serveDead = false; } // Reset đủ cờ luật chạm & khóa phát bóng hỏng
  update(dt, onPoint) { // Cập nhật quỹ đạo, thua ngay khi phát bóng chạm lưới chưa qua lưới & va chạm
    if (this.serveDead) return; // Pha bóng đã chốt lỗi, không cập nhật thêm
    const crossedNet = (this.lastTeam === 'left' && this.x > COURT.netX) || (this.lastTeam === 'right' && this.x < COURT.netX); // Kiểm tra bóng đã qua lưới
    if (this.isServeTouch && !this.serveClearedNet) { // Theo dõi bóng giao vượt sang sân đối thủ
      const passedLeft = this.serveSide === 'left' && this.x > COURT.netX + this.radius; // Trái giao sang phải
      const passedRight = this.serveSide === 'right' && this.x < COURT.netX - this.radius; // Phải giao sang trái
      if (passedLeft || passedRight) this.serveClearedNet = true; // Đã vượt lưới hợp lệ
    }
    const gMult = this.fire && crossedNet ? 1.12 : 0.88; // Bẻ góc cắm sâu khi đập cháy qua lưới để không vọt biên
    this.vy += COURT.gravity * gMult * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.spin += this.vx * 0.015 * dt; this.vx *= 1 - 0.14 * dt; // Tích phân vị trí
    if (Math.abs(this.x - COURT.netX) < this.radius + 6 && this.y > COURT.netTopY) { // Chạm lưới
      if (this.isServeTouch && !this.serveClearedNet && this.serveSide) { // Phát bóng chạm lưới chưa qua lưới -> thua ngay, không đánh tiếp
        const winner = this.serveSide === 'left' ? 'right' : 'left'; // Đội đối thủ ghi điểm
        this.serveDead = true; this.isServeTouch = false; this.vx = 0; this.vy = 0; // Khóa chết pha giao
        onPoint(winner, 'SERVE NET FAULT!'); return; // Chốt thua ngay lập tức
      }
      if (this.y < COURT.netTopY + 14 && this.vy > 0) { this.y = COURT.netTopY - this.radius; this.vy = -Math.abs(this.vy) * 0.58; } // Nảy mép lưới
      else { this.x = this.x < COURT.netX ? COURT.netX - this.radius - 7 : COURT.netX + this.radius + 7; this.vx *= -0.45; this.fire = false; } // Bật ra khỏi lưới
    }
    if (this.x < 15 || this.x > COURT.width - 15) { // Ra biên dọc
      if (this.isServeTouch && !this.serveClearedNet && this.serveSide) { const winner = this.serveSide === 'left' ? 'right' : 'left'; this.serveDead = true; this.isServeTouch = false; onPoint(winner, 'SERVE FAULT!'); return; } // Phát bóng hỏng ra biên
      onPoint(this.lastTeam === 'left' ? 'right' : 'left', 'OUT!'); return; // Ra biên thường
    }
    if (this.y + this.radius >= COURT.floorY) { // Chạm sàn
      this.y = COURT.floorY - this.radius; this.fire = false; // Đặt lại sát sàn
      if (this.isServeTouch && !this.serveClearedNet && this.serveSide) { const winner = this.serveSide === 'left' ? 'right' : 'left'; this.serveDead = true; this.isServeTouch = false; onPoint(winner, 'SERVE FAULT!'); return; } // Phát bóng chưa qua lưới chạm sàn -> thua ngay
      const inCourt = this.x + this.radius >= COURT.leftLine && this.x - this.radius <= COURT.rightLine; // Trong sân
      onPoint(!inCourt ? (this.lastTeam === 'left' ? 'right' : 'left') : (this.x < COURT.netX ? 'right' : 'left'), inCourt ? 'IN!' : 'OUT!'); // Tính điểm
    }
  }
  draw(ctx) { // Vẽ bóng với đường sọc cong đặc trưng
    ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.spin); // Xoay bóng theo vận tốc
    if (this.fire) { ctx.fillStyle = 'rgba(249,115,22,0.48)'; ctx.beginPath(); ctx.arc(0, 0, this.radius + 12, 0, Math.PI * 2); ctx.fill(); } // Hào quang đập cháy
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, this.radius, 0, Math.PI * 2); ctx.fill(); // Thân bóng
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, this.radius * 0.72, -0.4, 2.2); ctx.stroke(); // Sọc xanh 1
    ctx.beginPath(); ctx.arc(0, 0, this.radius * 0.72, 2.7, 5.3); ctx.stroke(); // Sọc xanh 2
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, this.radius, 0, Math.PI * 2); ctx.stroke(); // Viền bóng
    ctx.restore(); // Khôi phục context
  }
}

const Game = { // Engine điều khiển trận đấu Story
  canvas: document.getElementById('gameCanvas'), ctx: null, running: false, paused: false, lastTime: 0, // Trạng thái vòng lặp
  chapter: null, scoreA: 0, scoreB: 0, setsA: 0, setsB: 0, setNum: 1, state: 'serving', timer: 0, serving: 'left', // Điểm & set
  teamA: [], teamB: [], ctrlIdx: 0, ball: new BallEntity(), lastSetTime: 0, lastSetSide: null, camX: 300, keys: {}, // Đội hình & nhịp bước 2
  shakeTime: 0, shakeIntensity: 0, // Thời gian và biên độ rung camera

  init() { // Khởi tạo game
    this.ctx = this.canvas.getContext('2d'); // Context 2D
    SaveData.load(); // Nạp save
    UI.init(); // Nạp UI
    window.addEventListener('keydown', e => { // Phím bấm
      const k = e.key.toLowerCase(); this.keys[k] = true; // Lưu phím
      if (!this.running || this.paused) return; // Bỏ qua nếu ngoài trận
      const p = this.teamA[this.ctrlIdx]; if (!p) return; // VĐV điều khiển
      if (k === 'w') p.jump(); // Nhảy
      else if (k === 's') { this.ctrlIdx = (this.ctrlIdx + 1) % 3; this.syncCtrl(); } // Đổi VĐV
      else if (k === 'j') this.receive(p); // Đỡ bước 1
      else if (k === 'k') this.setBall(p); // Chuyền bước 2
      else if (k === 'l') { if (this.state === 'serving' && this.serving === 'left') this.serve(p); else if (!p.grounded) p.isCharging = true; else if (p.isFrontRow && Math.abs(p.x - COURT.netX) < 155) { p.jump(); p.setAnim('block', 0.45); } } // Giao / gồng đập / chắn
    });
    window.addEventListener('keyup', e => { // Nhả phím
      const k = e.key.toLowerCase(); this.keys[k] = false; // Xóa phím
      if (k === 'l' && this.running && !this.paused) { const p = this.teamA[this.ctrlIdx]; if (p && p.isCharging) { this.spike(p); p.isCharging = false; p.spikeCharge = 0; } } // Đập bóng
    });
    requestAnimationFrame(t => this.loop(t)); // Chạy vòng lặp
  },

  startChapter(ch) { // Bắt đầu chương Story
    this.chapter = ch; this.scoreA = 0; this.scoreB = 0; this.setsA = 0; this.setsB = 0; this.setNum = 1; // Reset tỷ số
    this.lastSetTime = 0; this.lastSetSide = null; this.shakeTime = 0; this.shakeIntensity = 0; // Reset nhịp & rung
    const l = SaveData.state.lineup; // Đội hình người chơi
    this.teamA = [new PlayerEntity(l.spiker, 'left', 'spiker', 370, '#0284c7', '#f8fafc'), new PlayerEntity(l.setter, 'left', 'setter', 670, '#0284c7', '#f8fafc'), new PlayerEntity(l.receiver, 'left', 'receiver', 520, '#0284c7', '#f8fafc')]; // Dàn trải trên sân trái 1880px
    this.teamB = [new PlayerEntity(ch.members[0], 'right', 'spiker', 1510, ch.jersey, ch.trim, ch.aiMult), new PlayerEntity(ch.members[1], 'right', 'setter', 1210, ch.jersey, ch.trim, ch.aiMult), new PlayerEntity(ch.members[2], 'right', 'receiver', 1360, ch.jersey, ch.trim, ch.aiMult)]; // Dàn trải trên sân phải 1880px
    this.ctrlIdx = 0; this.syncCtrl(); // Đồng bộ VĐV
    safeText('hud-team-a', 'YOUR TEAM'); safeText('hud-team-b', ch.enemyName); // Tên đội
    UI.hideAll(); document.getElementById('hud-match').classList.remove('hidden'); // Hiện HUD
    this.running = true; this.paused = false; this.prepareRally('left'); // Vào giao bóng
  },

  syncCtrl() { // Đồng bộ cờ điều khiển
    this.teamA.forEach((p, i) => (p.isControlled = i === this.ctrlIdx)); // Cập nhật cờ
    const p = this.teamA[this.ctrlIdx]; // VĐV hiện tại
    safeText('hud-active-role', p.role.toUpperCase()); safeText('hud-active-name', p.charData.name.toUpperCase()); // Text HUD
  },

  prepareRally(servingSide) { // Đặt lại vị trí trước pha bóng
    this.serving = servingSide; this.state = 'serving'; this.timer = 0; this.lastSetTime = 0; this.lastSetSide = null; // Reset trạng thái
    const posA = [370, 670, 520], posB = [1510, 1210, 1360]; // Đội hình cơ bản trên sân 1880px
    this.teamA.forEach((p, i) => { p.x = i === 0 && servingSide === 'left' ? COURT.leftLine - 28 : posA[i]; p.y = COURT.floorY; p.vx = 0; p.vy = 0; p.grounded = true; }); // Reset đội trái
    this.teamB.forEach((p, i) => { p.x = i === 0 && servingSide === 'right' ? COURT.rightLine + 28 : posB[i]; p.y = COURT.floorY; p.vx = 0; p.vy = 0; p.grounded = true; }); // Reset đội phải
    this.ball.reset(servingSide === 'left' ? this.teamA[0].x + 28 : this.teamB[0].x - 28, COURT.floorY - 115); // Nâng điểm giao cao hơn để dễ vượt lưới
    this.updateHUD(); // Cập nhật điểm
  },

  canHit(p, reach) { const cy = p.grounded ? p.y - 52 : p.y - 68; return Math.hypot(this.ball.x - p.x, this.ball.y - cy) <= reach; }, // Tầm chạm bóng

  predictX(targetY) { // Dự đoán điểm rơi ngang
    let x = this.ball.x, y = this.ball.y, vx = this.ball.vx, vy = this.ball.vy; const dt = 0.016, g = COURT.gravity * 0.88; // Khớp lực cản & trọng lực
    for (let i = 0; i < 95; i++) { vy += g * dt; x += vx * dt; y += vy * dt; vx *= 1 - 0.14 * dt; if (vy > 0 && y >= targetY) return x; } // Mô phỏng
    return x; // Trả về X
  },

  registerTouch(p, isBlock = false) { // Luật 3 chạm/bên (chắn không tính; phát bóng hỏng bị khóa tuyệt đối)
    if (this.state !== 'rally' || this.ball.serveDead) return false; // Chặn mọi chạm khi pha giao đã chết
    if (this.ball.isServeTouch && !this.ball.serveClearedNet) return false; // Chưa qua lưới thì không ai được chạm tiếp
    if (isBlock) { this.ball.lastTeam = p.side; this.ball.lastPlayer = p; this.ball.afterBlock = true; this.ball.isServeTouch = false; this.ball.fire = false; return true; } // Chắn lưới không tính vào 3 chạm
    const isNewSide = this.ball.lastTeam !== p.side || this.ball.isServeTouch; // Đổi bên hoặc vừa nhận phát bóng
    if (isNewSide) { // Bắt đầu lượt 3 chạm mới cho đội này
      this.ball.lastTeam = p.side; this.ball.lastPlayer = null; this.ball.touches = 0; this.ball.afterBlock = false; this.ball.isServeTouch = false; this.ball.serveSide = null; this.ball.serveClearedNet = false; this.ball.serveDead = false; // Reset về 0 trước khi cộng chạm đầu
    }
    if (this.ball.lastPlayer === p && !this.ball.afterBlock) { this.onPoint(p.side === 'left' ? 'right' : 'left', 'DOUBLE HIT!'); return false; } // Lỗi chạm 2 lần liên tiếp
    this.ball.touches += 1; this.ball.lastPlayer = p; this.ball.afterBlock = false; // Cộng chạm hợp lệ
    if (this.ball.touches > 3) { this.onPoint(p.side === 'left' ? 'right' : 'left', '4 TOUCHES!'); return false; } // Quá 3 lần chạm/bên
    return true; // Hợp lệ trong giới hạn 3 chạm
  },

  serve(p) { // Phát bóng mạnh & có độ vồng đủ qua lưới trên sân 1880px
    if (this.state !== 'serving') return; // Kiểm tra trạng thái
    p.jump(); // Nhảy phát bóng
    setTimeout(() => { // Chạm bóng ở đỉnh nhảy
      if (this.state !== 'serving') return; // Kiểm tra lại
      const dir = p.side === 'left' ? 1 : -1; // Hướng sang địch
      this.ball.vx = dir * (1040 + p.stats.power * 3.6); this.ball.vy = -610; // Tăng lực ngang & độ vồng để dễ vượt lưới
      this.ball.lastTeam = p.side; this.ball.lastPlayer = p; this.ball.touches = 0; this.ball.isServeTouch = true; this.ball.serveSide = p.side; this.ball.serveClearedNet = false; this.ball.serveDead = false; this.ball.afterBlock = false; this.state = 'rally'; // Ghi nhận trạng thái phát bóng chờ vượt lưới
    }, 180);
  },

  receive(p) { // Bước 1: đỡ bóng về Setter
    p.setAnim('receive', 0.22); if (!this.canHit(p, 138) || !this.registerTouch(p)) return; // Mở tầm đỡ & kiểm tra luật 3 chạm
    const team = p.side === 'left' ? this.teamA : this.teamB; const setter = team.find(m => m.role === 'setter') || p; // Tìm Setter
    const dir = p.side === 'left' ? 1 : -1; // Hướng lưới
    const tx = setter !== p ? Math.max(p.side === 'left' ? COURT.leftLine + 150 : COURT.netX + 150, Math.min(p.side === 'left' ? COURT.netX - 150 : COURT.rightLine - 150, setter.x)) : COURT.netX - dir * 260; // Điểm đích
    const t = 0.88, g = COURT.gravity * 0.88; // Thời gian bay
    this.ball.vx = (tx - this.ball.x) / t; this.ball.vy = (COURT.floorY - 135 - this.ball.y - 0.5 * g * t * t) / t; this.ball.fire = false; // Vận tốc đỡ
  },

  setBall(p) { // Bước 2: chuyền bổng + nhịp chờ 0.18s
    p.setAnim('set', 0.22); if (!this.canHit(p, 106) || !this.registerTouch(p)) return; // Kiểm tra tầm & luật 3 chạm
    const dir = p.side === 'left' ? 1 : -1; const tx = COURT.netX - dir * 165; const t = 0.96; const g = COURT.gravity * 0.88; // Điểm đập chuẩn
    this.ball.vx = (tx - this.ball.x) / t; this.ball.vy = (COURT.netTopY - 82 - this.ball.y - 0.5 * g * t * t) / t; this.ball.fire = false; // Quỹ đạo chuyền
    this.lastSetTime = performance.now() / 1000; this.lastSetSide = p.side; // Ghi nhịp bước 2
    if (p.side === 'left') { const spIdx = this.teamA.findIndex(m => m.role === 'spiker'); if (spIdx !== -1) { this.ctrlIdx = spIdx; this.syncCtrl(); } } // Chuyển sang chủ công
  },

  spike(p, zone = 'deep') { // Bước 3: đập siêu mạnh cho sân 1880px + ép góc cắm vào sân
    p.setAnim('spike', 0.32); if (!this.canHit(p, 128) || !this.registerTouch(p)) return; // Tầm chạm rộng & kiểm tra luật 3 chạm
    const dir = p.side === 'left' ? 1 : -1; // Hướng sang sân địch
    const heightAboveFloor = COURT.floorY - p.y; // Độ cao bật nhảy
    const chargeBonus = 1 + (p.spikeCharge || 0) * 0.28; // Cộng lực khi gồng đập
    const perfect = !p.grounded && (heightAboveFloor > 85 || (p.spikeCharge || 0) >= 0.38); // Dễ đạt cú đập chuẩn
    const spd = (1320 + p.stats.power * 7.6) * chargeBonus * (perfect ? 1.42 : 1.12); // Tăng lực đập rõ rệt
    const zoneMultX = zone === 'short' ? 0.76 : zone === 'mid' ? 0.96 : 1.16; // Tầm rơi theo vùng sân
    this.ball.vx = dir * spd * zoneMultX; // Tốc độ ngang xé gió
    this.ball.vy = perfect ? (zone === 'short' ? 1040 : 910) : 600; // Ép góc cắm sâu xuống sân
    this.ball.fire = perfect || (p.spikeCharge || 0) >= 0.3; // Bật vệt lửa
    this.shakeTime = perfect ? 0.3 : 0.16; // Rung camera
    this.shakeIntensity = perfect ? 19 : 9; // Biên độ rung
    this.banner(perfect ? 'MEGA THUNDER SPIKE!' : 'HEAVY SPIKE!'); // Nhãn cú đập
  },

  updateAI(team, side, dt) { // AI thông minh cho cả 2 đội
    const home = side === 'left' ? [370, 670, 520] : [1510, 1210, 1360]; // Vị trí thủ trên sân 1880px
    const dir = side === 'left' ? 1 : -1; // Hướng lưới
    const myTouches = (this.ball.lastTeam === side && !this.ball.isServeTouch) ? this.ball.touches : 0; // Số chạm hợp lệ của đội này (0 = Bước 1, không tính phát bóng)
    const predX = this.predictX(COURT.floorY - 65); // Điểm rơi dự đoán
    const setElapsed = this.lastSetSide === side ? performance.now() / 1000 - this.lastSetTime : 99; // Nhịp trễ sau bước 2

    team.forEach((p, idx) => { // Duyệt từng VĐV
      if (side === 'left' && idx === this.ctrlIdx) return; // Nhường người chơi
      let targetX = home[idx], sprint = 1.0; // Mục tiêu

      if (this.state === 'serving' && this.serving === side) { // Giao bóng
        if (idx === 0) { targetX = side === 'left' ? COURT.leftLine - 28 : COURT.rightLine + 28; this.timer += dt; if (this.timer > 0.7) this.serve(p); } // Giao
        p.vx = Math.abs(targetX - p.x) > 6 ? Math.sign(targetX - p.x) * p.maxSpeed : 0; return; // Di chuyển
      }

      if (this.state === 'rally') { // Trong pha rally
        if (this.ball.serveDead || (this.ball.isServeTouch && !this.ball.serveClearedNet)) { // Phát bóng hỏng/chưa qua lưới: cấm đánh tiếp
          p.vx = Math.abs(targetX - p.x) > 6 ? Math.sign(targetX - p.x) * p.maxSpeed : 0; return; // Giữ vị trí chờ chốt lỗi
        }
        const onMySide = side === 'left' ? this.ball.x < COURT.netX : this.ball.x > COURT.netX; // Bóng ở sân mình
        const coming = this.ball.lastTeam !== side && ((side === 'left' && this.ball.vx < -20) || (side === 'right' && this.ball.vx > 20)); // Bóng đang sang
        if (onMySide || coming) { // Phòng thủ & tổ chức
          const pool = team.filter(m => !(this.ball.lastPlayer === m && !this.ball.afterBlock)); // Người hợp lệ
          const pickPool = pool.length ? pool : team; // Dự phòng
          let primary = pickPool.reduce((a, b) => (Math.abs(a.x - predX) < Math.abs(b.x - predX) ? a : b)); // Gần bóng nhất
          if (myTouches === 0) primary = pickPool.find(m => m.role === 'receiver') || primary; // Bước 1: Receiver
          else if (myTouches === 1) primary = pickPool.find(m => m.role === 'setter') || primary; // Bước 2: Setter
          else primary = pickPool.find(m => m.role === 'spiker') || primary; // Bước 3: Spiker

          if (primary === p) { // Người xử lý chính
            if (myTouches === 0) { // Đỡ bước 1
              sprint = 1.24; targetX = predX; // Bám điểm rơi
              if (this.canHit(p, 138) && p.aiTimer <= 0) { p.aiTimer = 0.02; this.receive(p); return; } // Đỡ về Setter
            } else if (myTouches === 1) { // Chuyền bước 2
              targetX = predX; // Bám bóng
              if (this.canHit(p, 120) && p.aiTimer <= 0) { p.aiTimer = 0.04; this.setBall(p); return; } // Chuyền bổng
            } else { // Chờ 0.18s rồi bật nhảy đập
              const ready = setElapsed >= 0.18; // Nhịp chờ ngắn
              targetX = COURT.netX - dir * 168; // Điểm đập
              if (ready && Math.abs(this.ball.x - p.x) < 130 && this.ball.y < COURT.netTopY + 55 && this.ball.vy < 180 && p.grounded && p.cd <= 0) { p.jump(); p.spikeCharge = 0.75; p.cd = 0.35; } // Nhảy & gồng đập
              if (ready && this.ball.y < COURT.floorY - 95 && this.canHit(p, 128) && p.aiTimer <= 0) { p.aiTimer = 0.02; this.spike(p, Math.random() < 0.5 ? 'short' : 'deep'); p.spikeCharge = 0; return; } // Đập
            }
          } else if (myTouches === 0 && p.role === 'setter') targetX = COURT.netX - dir * 260; // Setter vào vị trí
        } else if (p.role === 'spiker') { // Chắn lưới khi bóng ở sân địch
          targetX = COURT.netX - dir * 58; // Áp lưới
          if (Math.abs(this.ball.x - COURT.netX) < 220 && this.ball.y < COURT.netTopY + 60 && p.grounded && p.cd <= 0) { p.jump(); p.setAnim('block', 0.45); p.cd = 0.6; } // Nhảy chắn
        }
      }
      const dx = targetX - p.x; p.vx = Math.abs(dx) > 6 ? Math.sign(dx) * p.maxSpeed * sprint : 0; // Vận tốc
    });
  },

  onPoint(winner, label) { // Ghi điểm
    if (this.state !== 'rally') return; // Chống trùng
    this.state = 'point'; this.timer = 0; this.serving = winner; // Chuyển trạng thái
    if (winner === 'left') { this.scoreA++; this.teamA.forEach(p => p.setAnim('celebrate', 1.2)); } // Ăn mừng trái
    else { this.scoreB++; this.teamB.forEach(p => p.setAnim('celebrate', 1.2)); } // Ăn mừng phải
    this.banner(`${label} • ${winner === 'left' ? 'POINT!' : 'OPPONENT'}`); // Banner
    this.updateHUD(); // Cập nhật điểm
  },

  updateHUD() { safeText('hud-score-a', this.scoreA); safeText('hud-score-b', this.scoreB); safeText('hud-mode-label', `CHAPTER ${this.chapter.ch} • SET ${this.setNum} (${this.setsA}-${this.setsB})`); }, // HUD

  finishMatch(won) { // Kết thúc trận Story
    this.running = false; // Dừng
    const reward = won ? this.chapter.reward : 60; // Thưởng
    SaveData.state.coins += reward; // Cộng sao
    let unlockText = ''; // Thông báo
    if (won && !SaveData.state.cleared.includes(this.chapter.ch)) { SaveData.state.cleared.push(this.chapter.ch); unlockText = `Đã mở khóa Chương ${this.chapter.ch + 1}!`; } // Lưu tiến độ
    SaveData.save(); // Lưu save
    safeText('result-badge', won ? 'VICTORY' : 'DEFEAT'); safeText('result-title', won ? 'CHIẾN THẮNG STORY!' : 'THẤT BẠI — THỬ LẠI NHÉ!'); safeText('result-score-line', `SET ${this.setsA} - ${this.setsB}`); safeText('reward-coins', `+${reward} ★`); // Kết quả
    const u = document.getElementById('reward-unlock'); if (unlockText) { u.textContent = unlockText; u.classList.remove('hidden'); } else u.classList.add('hidden'); // Mở khóa
    document.getElementById('hud-match').classList.add('hidden'); document.getElementById('screen-result').classList.add('active'); // Đổi màn
  },

  togglePause() { this.paused = !this.paused; document.getElementById('screen-pause').classList.toggle('active', this.paused); }, // Pause
  restartMatch() { this.paused = false; document.getElementById('screen-pause').classList.remove('active'); this.startChapter(this.chapter); }, // Chơi lại
  quitToMenu() { this.running = false; this.paused = false; document.getElementById('hud-match').classList.add('hidden'); UI.openScreen('menu'); }, // Về menu
  banner(text) { const b = document.getElementById('action-banner'); b.textContent = text; b.classList.remove('hidden'); clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.add('hidden'), 1000); }, // Banner

  loop(ts) { // Vòng lặp 60fps
    const dt = Math.min(0.05, (ts - this.lastTime) / 1000 || 0.016); this.lastTime = ts; // Delta time
    if (this.running && !this.paused) { // Đang đấu
      const p = this.teamA[this.ctrlIdx]; // VĐV điều khiển
      let dir = 0; if (this.keys['a']) dir -= 1; if (this.keys['d']) dir += 1; p.vx = dir * p.maxSpeed; // Di chuyển
      if (this.state === 'serving') { const srv = this.serving === 'left' ? this.teamA[0] : this.teamB[0]; this.ball.x = srv.x + (this.serving === 'left' ? 28 : -28); this.ball.y = srv.y - 115; } // Bóng bám tay ở độ cao giao mới
      this.updateAI(this.teamA, 'left', dt); this.updateAI(this.teamB, 'right', dt); // AI 2 bên
      this.teamA.forEach(m => m.update(dt, 40, COURT.netX - 24)); this.teamB.forEach(m => m.update(dt, COURT.netX + 24, COURT.width - 40)); // Cập nhật VĐV
      if (this.state === 'rally') this.ball.update(dt, (w, lbl) => this.onPoint(w, lbl)); // Cập nhật bóng
      else if (this.state === 'point') { this.timer += dt; if (this.timer >= 1.3) { // Nghỉ ngắn
        if (Math.max(this.scoreA, this.scoreB) >= 25 && Math.abs(this.scoreA - this.scoreB) >= 2) { // Hết set
          if (this.scoreA > this.scoreB) this.setsA++; else this.setsB++; // Cộng set
          if (this.setsA >= 2 || this.setsB >= 2) { this.finishMatch(this.setsA > this.setsB); return; } // Hết trận
          this.setNum++; this.scoreA = 0; this.scoreB = 0; // Set mới
        }
        this.prepareRally(this.serving); // Pha tiếp
      }}
      this.camX += (Math.max(0, Math.min(COURT.width - 1280, this.ball.x - 640)) - this.camX) * 5.5 * dt; // Camera theo bóng trên sân 1880px
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt); // Giảm thời gian rung camera
      safeWidth('hud-stamina-fill', p.stamina); safeWidth('hud-charge-fill', p.spikeCharge * 100); // Thanh HUD
    }
    this.render(); requestAnimationFrame(t => this.loop(t)); // Frame tiếp
  },

  render() { // Vẽ sân, lưới, nhân vật và bóng
    const ctx = this.ctx; ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); // Nền
    const shakeX = this.shakeTime > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0; // Độ lệch rung ngang
    const shakeY = this.shakeTime > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0; // Độ lệch rung dọc
    ctx.save(); ctx.translate(-this.camX + shakeX, shakeY); // Camera + rung
    const wall = ctx.createLinearGradient(0, 0, 0, COURT.floorY); wall.addColorStop(0, '#0f172a'); wall.addColorStop(1, '#334155'); // Gradient tường
    ctx.fillStyle = wall; ctx.fillRect(0, 0, COURT.width, COURT.floorY); // Tường nhà thi đấu
    ctx.fillStyle = '#d97706'; ctx.fillRect(COURT.leftLine, COURT.floorY, COURT.rightLine - COURT.leftLine, 36); // Sàn gỗ mở rộng
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(COURT.leftLine, COURT.floorY + 14); ctx.lineTo(COURT.rightLine, COURT.floorY + 14); ctx.stroke(); // Vạch sân
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(COURT.netX - 4, COURT.netTopY, 8, COURT.floorY - COURT.netTopY); // Lưới
    this.teamA.forEach(p => p.draw(ctx)); this.teamB.forEach(p => p.draw(ctx)); this.ball.draw(ctx); // 6 VĐV & bóng
    ctx.restore(); // Khôi phục
  }
};

const UI = { // Quản lý UI Story & Roster
  slot: 'spiker', selectedChar: 'hinata', // Vị trí & VĐV chọn
  init() { this.renderStory(); this.renderRoster(); }, // Khởi tạo
  hideAll() { document.querySelectorAll('.ui-screen').forEach(s => s.classList.remove('active')); }, // Ẩn màn
  openScreen(name) { this.hideAll(); SaveData.syncUI(); if (name === 'story') this.renderStory(); if (name === 'roster') this.renderRoster(); document.getElementById(`screen-${name}`).classList.add('active'); }, // Mở màn
  renderStory() { // Danh sách chương
    const box = document.getElementById('story-chapters'); box.innerHTML = ''; // Xóa cũ
    STORY_CHAPTERS.forEach((ch, i) => { // Duyệt chương
      const cleared = SaveData.state.cleared.includes(ch.ch); // Đã qua
      const unlocked = i === 0 || SaveData.state.cleared.includes(STORY_CHAPTERS[i - 1].ch); // Mở khóa
      const card = document.createElement('div'); card.className = `story-card ${cleared ? 'cleared' : ''} ${!unlocked ? 'locked' : ''}`; // Thẻ
      card.innerHTML = `<div><small style="color:#facc15;">CHƯƠNG ${ch.ch} ${cleared ? '• ĐÃ QUA' : ''}</small><h3>${ch.title}</h3><p style="color:#94a3b8;font-size:13px;margin-top:6px;">Đối thủ: <b>${ch.enemyName}</b> • Thưởng: <b>+${ch.reward} ★</b></p></div><button class="btn-anime primary" ${!unlocked ? 'disabled' : ''}>${unlocked ? 'VÀO TRẬN ▶' : 'CHƯA MỞ'}</button>`; // Nội dung
      if (unlocked) card.querySelector('button').onclick = () => Game.startChapter(ch); // Bắt đầu
      box.appendChild(card); // Thêm thẻ
    });
  },
  selectSlot(role) { this.slot = role; document.querySelectorAll('.slot-btn').forEach(b => b.classList.toggle('active', b.dataset.slot === role)); this.renderRoster(); }, // Chọn vị trí
  renderRoster() { // Đội hình & nâng cấp
    const l = SaveData.state.lineup; ['spiker', 'setter', 'receiver'].forEach(r => safeText(`slot-${r}-name`, (CHARACTER_ROSTER.find(c => c.id === l[r]) || CHARACTER_ROSTER[0]).name)); // Tên vị trí
    const grid = document.getElementById('roster-cards'); grid.innerHTML = ''; // Lưới
    CHARACTER_ROSTER.forEach(c => { // Duyệt VĐV
      const ok = SaveData.state.unlocked.includes(c.id); const card = document.createElement('div'); card.className = 'char-card'; // Trạng thái
      card.innerHTML = `<b style="color:${c.hair}">${c.name}</b><div style="font-size:12px;color:#94a3b8;">${c.rolePref.toUpperCase()} • ${ok ? 'ĐÃ MỞ' : c.cost + ' ★'}</div>`; // Nội dung
      card.onclick = () => { if (ok) { SaveData.state.lineup[this.slot] = c.id; SaveData.save(); } this.selectedChar = c.id; this.renderRoster(); }; // Chọn
      grid.appendChild(card); // Thêm
    });
    const c = CHARACTER_ROSTER.find(x => x.id === this.selectedChar) || CHARACTER_ROSTER[0]; const ok = SaveData.state.unlocked.includes(c.id); const st = SaveData.stats(c.id); // Chi tiết
    document.getElementById('roster-detail').innerHTML = `<h2 style="color:${c.hair}">${c.name}</h2>` + ['speed', 'jump', 'power', 'control'].map(k => `<div class="stat-row"><small>${k.toUpperCase()}: <b>${st[k]}</b></small><div class="stat-track"><div class="stat-fill" style="width:${st[k]}%"></div></div>${ok ? `<button class="btn-mini" style="margin-top:4px;" onclick="UI.upgrade('${c.id}','${k}')">+3 (100 ★)</button>` : ''}</div>`).join('') + (!ok ? `<button class="btn-anime primary" onclick="UI.unlock('${c.id}',${c.cost})">MỞ KHÓA (${c.cost} ★)</button>` : ''); // Nâng cấp
  },
  unlock(id, cost) { if (SaveData.state.coins < cost) return; SaveData.state.coins -= cost; SaveData.state.unlocked.push(id); SaveData.save(); this.renderRoster(); }, // Mở khóa
  upgrade(id, k) { if (SaveData.state.coins < 100) return; SaveData.state.coins -= 100; SaveData.state.upgrades[id][k]++; SaveData.save(); this.renderRoster(); }, // Nâng chỉ số
  handleResultNext() { document.getElementById('screen-result').classList.remove('active'); this.openScreen('story'); } // Về Story
};

window.addEventListener('DOMContentLoaded', () => Game.init()); // Khởi chạy
