interface Props {
  /**
   * 'hero' — the big hanging sign on the menu.
   * 'wall' — the compact version mounted on the shop wall during play.
   */
  variant?: 'hero' | 'wall'
}

/** The shop's own signboard: Indira's Flower Shop. */
export function ShopSign({ variant = 'hero' }: Props) {
  return (
    <div className={`sign sign--${variant}`}>
      {variant === 'hero' && (
        <>
          <span className="sign__rope sign__rope--l" aria-hidden="true" />
          <span className="sign__rope sign__rope--r" aria-hidden="true" />
        </>
      )}

      <div className="sign__board">
        <span className="sign__vine sign__vine--l" aria-hidden="true">
          🌿
        </span>

        <span className="sign__text">
          <span className="sign__owner">Indira&rsquo;s</span>
          <span className="sign__shop">Flower Shop</span>
        </span>

        <span className="sign__vine sign__vine--r" aria-hidden="true">
          🌿
        </span>
      </div>
    </div>
  )
}
