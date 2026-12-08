export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* 柔和冷调极光层：三团不同周期缓慢漂移，让毛玻璃背后的明暗层次产生呼吸感 */}
      <div className="aurora-orb aurora-orb-1" />
      <div className="aurora-orb aurora-orb-2" />
      <div className="aurora-orb aurora-orb-3" />
      {/* 极淡的冰晶微点阵景深，边缘平滑淡出，不干扰正文阅读 */}
      <div className="ice-grid-veil" />
    </div>
  )
}
