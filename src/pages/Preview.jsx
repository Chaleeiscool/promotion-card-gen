import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import html2canvas from 'html2canvas'

const PAGE_W = 794        // A4 portrait width at 96dpi
const PAGE_H = 1123       // A4 portrait height at 96dpi
const CUT_H = 5           // dashed cut line thickness
const MM = 96 / 25.4      // px per mm — used for margin conversion

const SIZE_LABELS = {
  full: 'เต็มหน้า A4',
  half: 'ครึ่งหน้า A4',
}

export default function Preview() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const margins = { top: 5, bottom: 5, left: 5, right: 5 }
  const captureRef = useRef(null)
  const [downloading, setDownloading] = useState(false)

  async function handleDownload() {
    const el = captureRef.current
    if (!el) return
    setDownloading(true)
    try {
      const imgs = Array.from(el.querySelectorAll('img'))

      // Wait for all images to be loaded
      await Promise.all(imgs.map(img => new Promise(resolve => {
        if (img.complete && img.naturalWidth > 0) resolve()
        else { img.onload = resolve; img.onerror = resolve }
      })))

      // html2canvas ignores object-fit:contain and stretches images.
      // Pre-render each image with correct contain letterboxing, swap src, then restore.
      const origAttrs = imgs.map(img => ({ src: img.src, objectFit: img.style.objectFit }))
      await Promise.all(imgs.map((img, i) => new Promise(resolve => {
        const cw = img.offsetWidth
        const ch = img.offsetHeight
        if (!cw || !ch || !img.naturalWidth) { resolve(); return }
        const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight)
        const dw = img.naturalWidth * scale
        const dh = img.naturalHeight * scale
        const c = document.createElement('canvas')
        c.width = cw
        c.height = ch
        const ctx = c.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, cw, ch)
        ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh)
        img.onload = resolve
        img.onerror = resolve
        img.src = c.toDataURL('image/png')
        img.style.objectFit = 'fill'
      })))

      const canvas = await html2canvas(el, {
        width: PAGE_W,
        height: PAGE_H,
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#ffffff',
      })

      imgs.forEach((img, i) => {
        img.src = origAttrs[i].src
        img.style.objectFit = origAttrs[i].objectFit
      })

      const link = document.createElement('a')
      link.download = 'promotion-card.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      setDownloading(false)
    }
  }

  if (!state) {
    navigate('/')
    return null
  }

  const { size } = state
  const isDual = size === 'half'
  const sizeLabel = SIZE_LABELS[size]

  const maxWidth = Math.min(typeof window !== 'undefined' ? window.innerWidth - 32 : 360, 500)
  const scale = maxWidth / PAGE_W
  const scaledPageH = Math.round(PAGE_H * scale)

  const mTop    = Math.round((margins.top    || 0) * MM)
  const mBottom = Math.round((margins.bottom || 0) * MM)
  const mLeft   = Math.round((margins.left   || 0) * MM)
  const mRight  = Math.round((margins.right  || 0) * MM)

  const cardW       = PAGE_W - mLeft - mRight
  const fullCardH   = PAGE_H - mTop - mBottom
  const halfCardH   = Math.floor((PAGE_H - mTop - mBottom - CUT_H) / 2)

  function handleBack() {
    if (isDual) {
      navigate('/form2', { state: { card1: state.card1, prefill: state.card2 } })
    } else {
      navigate(-1)
    }
  }

  const pageStyle = {
    width: PAGE_W,
    height: PAGE_H,
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    padding: `${mTop}px ${mRight}px ${mBottom}px ${mLeft}px`,
    boxSizing: 'border-box',
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-slate-800 text-white px-6 py-4 sticky top-0 z-10 flex items-center shadow">
        <button onClick={handleBack} className="text-indigo-200 text-sm font-medium shrink-0 mr-3">
          ← แก้ไข
        </button>
        <h1 className="text-xl font-bold flex-1">
          ตัวอย่าง ({sizeLabel})
        </h1>
      </div>

      <div className="p-4 flex flex-col items-center">
        {/* Portrait A4 wrapper */}
        <div
          className="overflow-hidden shadow-lg"
          style={{ width: maxWidth, height: scaledPageH }}
        >
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              ...pageStyle,
            }}
          >
            {isDual ? (
              <>
                <PromotionCard {...state.card1} width={cardW} height={halfCardH} pageSize="half" />
                <div style={{ height: CUT_H, display: 'flex', alignItems: 'center', backgroundColor: '#ffffff' }}>
                  <div style={{ width: '100%', borderTop: '2px dashed #bbbbbb' }} />
                </div>
                <PromotionCard {...state.card2} width={cardW} height={halfCardH} pageSize="half" />
              </>
            ) : (
              <PromotionCard {...state.card} width={cardW} height={fullCardH} pageSize="full" />
            )}
          </div>
        </div>
      </div>

      <div className="p-4 flex justify-center">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="w-full max-w-sm bg-indigo-600 disabled:opacity-40 text-white text-base font-semibold py-3 rounded-xl hover:bg-indigo-500 active:scale-95 transition-all"
        >
          {downloading ? 'กำลังโหลด…' : 'ดาวน์โหลด PNG'}
        </button>
      </div>

      {/* Hidden full-resolution capture target — no CSS scale transform */}
      <div style={{ position: 'fixed', top: 0, left: '-9999px', zIndex: -1, pointerEvents: 'none' }}>
        <div ref={captureRef} style={pageStyle}>
          {isDual ? (
            <>
              <PromotionCard {...state.card1} width={cardW} height={halfCardH} pageSize="half" />
              <div style={{ height: CUT_H, display: 'flex', alignItems: 'center', backgroundColor: '#ffffff' }}>
                <div style={{ width: '100%', borderTop: '2px dashed #bbbbbb' }} />
              </div>
              <PromotionCard {...state.card2} width={cardW} height={halfCardH} pageSize="half" />
            </>
          ) : (
            <PromotionCard {...state.card} width={cardW} height={fullCardH} pageSize="full" />
          )}
        </div>
      </div>
    </div>
  )
}

function PromotionCard(
  { productName, promoLabel, imageMode, originalPrice, promoPrice, image1, image2, width, height, pageSize, textStyle, buyQty, freeProductName, freeQty }
) {
  const pad = Math.round(width * 0.05)
  const gap = Math.round(width * 0.025)
  const font = { family: "'Sarabun', 'Noto Sans Thai', 'TH Sarabun New', sans-serif" }
  const isBuyXGetY = textStyle === 'buyxgety'
  const isDiscount = textStyle === 'discount'

  const cardBase = {
    width,
    height,
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
    fontFamily: font.family,
    overflow: 'hidden',
  }

  const dualPrice = (smallSize, largeSize) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <div style={{ fontSize: smallSize, color: '#999999', fontWeight: 600 }}>
        {originalPrice} THB
      </div>
      <div style={{ fontSize: largeSize, fontWeight: 800, color: '#111111', lineHeight: 1, letterSpacing: '-0.02em' }}>
        {promoPrice} THB
      </div>
    </div>
  )

  // Full A4: design in landscape (height×width), rotate 90° CW into portrait
  if (pageSize === 'full') {
    const LW = height
    const LH = width
    const landscapeInner = {
      position: 'absolute',
      left: width,
      top: 0,
      width: LW,
      height: LH,
      transform: 'rotate(90deg)',
      transformOrigin: '0 0',
      display: 'flex',
      flexDirection: 'column',
    }

    // Discount layout (landscape, rotated 90° CW into portrait):
    // Landscape LEFT strip → portrait TOP (text)
    // Landscape RIGHT portion TOP → portrait BOTTOM RIGHT (price)
    // Landscape RIGHT portion BOTTOM → portrait BOTTOM LEFT (image)
    if (isDiscount) {
      // The landscape div IS the natural reading orientation of the card (user rotates paper to read it).
      // Design it identically to the half-page layout: text on top, image-left + price-right on bottom.
      // rotate(90deg) handles fitting it into the portrait A4 frame — no inverse-mapping needed.
      const textH = Math.round(LH * 0.38)
      const bottomH = LH - textH
      const imgW = Math.round(LW * 0.55)
      const priceW = LW - imgW
      const hPad = Math.round(LH * 0.04)

      return (
        <div style={{ ...cardBase, position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              left: width,
              top: 0,
              width: LW,
              height: LH,
              transform: 'rotate(90deg)',
              transformOrigin: '0 0',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                height: textH,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: `0 ${hPad}px`,
                textAlign: 'center',
                gap: Math.round(LH * 0.04),
              }}
            >
              <div style={{ fontSize: Math.round(LH * 0.115), fontWeight: 800, color: '#111111', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
                {promoLabel}
              </div>
              <div style={{ fontSize: Math.round(LH * 0.09), fontWeight: 700, color: '#111111', lineHeight: 1.2 }}>
                {productName || 'ชื่อสินค้า'}
              </div>
            </div>
            <div style={{ height: bottomH, display: 'flex', flexDirection: 'row' }}>
              <div style={{ width: imgW, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {image1 ? (
                  <img src={image1} alt="สินค้า" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <span style={{ fontSize: Math.round(LH * 0.04), color: '#cccccc' }}>รูปสินค้า</span>
                )}
              </div>
              <div
                style={{
                  width: priceW,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: `0 ${Math.round(priceW * 0.05)}px`,
                  gap: Math.round(LH * 0.02),
                }}
              >
                <div style={{ fontSize: Math.round(LH * 0.07), color: '#999999', fontWeight: 600 }}>
                  {originalPrice} THB
                </div>
                <div style={{ fontSize: Math.round(LH * 0.18), fontWeight: 800, color: '#111111', lineHeight: 1, letterSpacing: '-0.02em' }}>
                  {promoPrice} THB
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    const textH = Math.round(LH * (isBuyXGetY ? 0.63 : 0.55))
    const imgH = LH - textH
    const photos = imageMode === 'two-images' ? [image1, image2] : [image1, image1]

    return (
      <div style={{ ...cardBase, position: 'relative' }}>
        <div style={landscapeInner}>
          <div
            style={{
              height: textH,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: Math.round(LH * 0.022),
              padding: `0 ${Math.round(LW * 0.04)}px`,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: Math.round(LH * 0.10), fontWeight: 800, color: '#111111', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
              {promoLabel}
            </div>
            {isBuyXGetY ? (
              <>
                <div style={{ fontSize: Math.round(LH * 0.065), fontWeight: 600, color: '#111111', lineHeight: 1.2 }}>
                  buy {productName} for {buyQty}
                </div>
                <div style={{ fontSize: Math.round(LH * 0.065), fontWeight: 600, color: '#111111', lineHeight: 1.2 }}>
                  get free {freeQty} {freeProductName}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 60, fontWeight: 600, color: '#111111', lineHeight: 1.3 }}>
                {productName || 'ชื่อสินค้า'}
              </div>
            )}
            {dualPrice(Math.round(LH * 0.07), Math.round(LH * 0.15))}
          </div>

          <div style={{ height: imgH, display: 'flex', gap: Math.round(LW * 0.008) }}>
            {photos.map((img, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {img ? (
                  <img
                    src={img}
                    alt={`สินค้า ${i + 1}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: i === 0 ? 'right center' : 'left center',
                    }}
                  />
                ) : (
                  <span style={{ fontSize: Math.round(LH * 0.04), color: '#cccccc' }}>รูปสินค้า {i + 1}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isDiscount) {
    const textH = Math.round(height * 0.38)
    const bottomH = height - textH
    const imgW = Math.round(width * 0.55)
    const priceW = width - imgW
    const hPad = Math.round(width * 0.04)

    return (
      <div style={{ ...cardBase, display: 'flex', flexDirection: 'column' }}>
        {/* Top: promo label + product name */}
        <div
          style={{
            height: textH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: `0 ${hPad}px`,
            textAlign: 'center',
            gap: Math.round(height * 0.025),
          }}
        >
          <div style={{ fontSize: Math.round(width * 0.09), fontWeight: 800, color: '#111111', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            {promoLabel}
          </div>
          <div style={{ fontSize: Math.round(width * 0.075), fontWeight: 700, color: '#111111', lineHeight: 1.2 }}>
            {productName || 'ชื่อสินค้า'}
          </div>
        </div>
        {/* Bottom: image left, price right */}
        <div style={{ height: bottomH, display: 'flex', flexDirection: 'row' }}>
          <div
            style={{
              width: imgW,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {image1 ? (
              <img src={image1} alt="สินค้า" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <span style={{ fontSize: Math.round(width * 0.035), color: '#cccccc' }}>รูปสินค้า</span>
            )}
          </div>
          <div
            style={{
              width: priceW,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: `0 ${Math.round(priceW * 0.06)}px`,
            }}
          >
            {dualPrice(Math.round(width * 0.055), Math.round(width * 0.115))}
          </div>
        </div>
      </div>
    )
  }

  if (imageMode === 'single') {
    const imgH = Math.round(height * 0.44)
    const textH = height - imgH

    return (
      <div style={{ ...cardBase, display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            height: textH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Math.round(height * 0.02),
            padding: `0 ${pad}px`,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 60, fontWeight: 800, color: '#111111', lineHeight: 1.2 }}>
            {productName || 'ชื่อสินค้า'}
          </div>

          <div style={{ display: 'inline-block' }}>
            <div
              style={{
                display: 'inline-block',
                border: '2px solid #111111',
                borderRadius: 6,
                padding: `${Math.round(height * 0.007)}px ${Math.round(width * 0.05)}px`,
                fontSize: Math.round(width * 0.042),
                fontWeight: 700,
                color: '#111111',
              }}
            >
              {promoLabel}
            </div>
          </div>

          {dualPrice(Math.round(width * 0.055), Math.round(width * 0.115))}
        </div>

        <div
          style={{
            height: imgH,
            overflow: 'hidden',
            backgroundColor: '#f8f8f8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {image1 ? (
            <img src={image1} alt="สินค้า" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <span style={{ fontSize: Math.round(width * 0.035), color: '#cccccc' }}>รูปสินค้า</span>
          )}
        </div>
      </div>
    )
  }

  // Buy 1 Get 1 layout (single-duplicate)
  if (imageMode === 'single-duplicate') {
    const textH = Math.round(height * 0.484)
    const imgH = height - textH

    return (
      <div style={{ ...cardBase, display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            height: textH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Math.round(height * 0.02),
            padding: `0 ${pad}px`,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: Math.round(width * 0.115), fontWeight: 800, color: '#111111', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            {promoLabel}
          </div>
          <div style={{ fontSize: 60, fontWeight: 600, color: '#111111', lineHeight: 1.3 }}>
            {productName || 'ชื่อสินค้า'}
          </div>
          {dualPrice(Math.round(width * 0.055), Math.round(width * 0.13))}
        </div>

        <div style={{ height: imgH, display: 'flex', gap: Math.round(width * 0.02) }}>
          {[image1, image1].map((img, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                backgroundColor: '#f8f8f8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {img ? (
                <img src={img} alt={`สินค้า ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <span style={{ fontSize: Math.round(width * 0.035), color: '#cccccc' }}>รูปสินค้า {i + 1}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Buy X Get Y layout
  if (isBuyXGetY) {
    const textH = Math.round(height * 0.57)
    const imgH = height - textH

    return (
      <div style={{ ...cardBase, display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            height: textH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Math.round(height * 0.02),
            padding: `0 ${pad}px`,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: Math.round(width * 0.09), fontWeight: 800, color: '#111111', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            {promoLabel}
          </div>
          <div style={{ fontSize: Math.round(width * 0.055), fontWeight: 600, color: '#111111', lineHeight: 1.2 }}>
            buy {productName} for {buyQty}
          </div>
          <div style={{ fontSize: Math.round(width * 0.055), fontWeight: 600, color: '#111111', lineHeight: 1.2 }}>
            get free {freeQty} {freeProductName}
          </div>
          {dualPrice(Math.round(width * 0.05), Math.round(width * 0.115))}
        </div>

        <div style={{ height: imgH, display: 'flex', gap }}>
          {[image1, image2].map((img, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                backgroundColor: '#f8f8f8',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {img ? (
                <img src={img} alt={`สินค้า ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <span style={{ fontSize: Math.round(width * 0.035), color: '#cccccc' }}>รูปสินค้า {i + 1}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Default vertical layout for two-images (custom promo types)
  const imgAreaHeight = Math.round(height * 0.36)

  return (
    <div style={{ ...cardBase, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: `${pad}px ${pad}px ${Math.round(pad * 0.5)}px`,
          gap: Math.round(height * 0.018),
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 60, fontWeight: 800, color: '#111111', lineHeight: 1.2, letterSpacing: '-0.01em' }}>
          {productName || 'ชื่อสินค้า'}
        </div>

        <div
          style={{
            display: 'inline-block',
            border: '2px solid #111111',
            borderRadius: 6,
            padding: `${Math.round(height * 0.008)}px ${Math.round(width * 0.05)}px`,
            fontSize: Math.round(width * 0.042),
            fontWeight: 700,
            color: '#111111',
            letterSpacing: '0.04em',
          }}
        >
          {promoLabel}
        </div>

        {dualPrice(Math.round(width * 0.055), Math.round(width * 0.115))}
      </div>

      <div style={{ height: imgAreaHeight, display: 'flex', gap, padding: `${Math.round(pad * 0.6)}px ${pad}px ${Math.round(pad * 0.7)}px` }}>
        {[image1, image2].map((img, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              border: '1px solid #e0e0e0',
              borderRadius: 8,
              overflow: 'hidden',
              backgroundColor: '#f8f8f8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {img ? (
              <img src={img} alt={`สินค้า ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <span style={{ fontSize: Math.round(width * 0.035), color: '#cccccc' }}>รูปสินค้า {i + 1}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
