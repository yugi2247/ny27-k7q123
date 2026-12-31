import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Globe from '../components/Globe'
import Globe3D from '../components/Globe3D'
import Env3D, { WEBGL2 } from '../components/env/Env3D'
import mapUrl from '../assets/london-map.jpg'

const SECONDS = 16
// the journey in three views: the apron at the gate, the map of London as we climb out, then the globe all the way to Chennai
const AIRPORT_UNTIL = 0.3, MAP_FROM = 0.24, MAP_UNTIL = 0.53, GLOBE_AT = 0.45
const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)))
const HOURS = 9
const KM = 8200
const ROUTE = 'M25.5 39C62 41 104 47 170 60'
const fmt = (n) => Math.round(n).toLocaleString('en-GB')

export default function Flight({ onLand }) {
  const progress = useRef(0)
  const globeP = useRef(0)   // the globe only starts its journey once we are above the clouds
  const [p, setP] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const id = setInterval(() => {
      const x = Math.min(1, (performance.now() - start) / 1000 / SECONDS)
      progress.current = x * x * (3 - 2 * x)
      const g = Math.min(1, Math.max(0, (x - GLOBE_AT) / (1 - GLOBE_AT)))
      globeP.current = g * g * (3 - 2 * g)
      setP(x)
      if (x >= 1) clearInterval(id)
    }, 100)
    return () => clearInterval(id)
  }, [])

  const left = Math.ceil(HOURS * (1 - progress.current))
  return (
    <div className="flight">
      <h2>London → Chennai</h2>
      <div className="window">
        {WEBGL2 && p < AIRPORT_UNTIL + 0.1 && <div className="fl-layer" style={{ opacity: 1 - ramp(p, AIRPORT_UNTIL - 0.04, AIRPORT_UNTIL + 0.06) }}><Env3D scene="airport" /></div>}
        {p >= MAP_FROM - 0.02 && p < MAP_UNTIL + 0.08 && (
          <div className="fl-layer fl-map" style={{ opacity: ramp(p, MAP_FROM, MAP_FROM + 0.07) * (1 - ramp(p, MAP_UNTIL - 0.04, MAP_UNTIL + 0.06)) }}>
            <div className="fl-mapbox">
              <img src={mapUrl} alt="" draggable="false" />
              <svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
                <defs><filter id="rglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2" /></filter></defs>
                <path d={ROUTE} className="fl-route-glow" filter="url(#rglow)" /><path d={ROUTE} className="fl-route" />
                <circle cx="25.5" cy="39" r="1.3" className="fl-pin" /><circle cx="25.5" cy="39" r="1.3" className="fl-ping" />
                <g className="fl-plane"><animateMotion dur="6s" begin="0.4s" fill="freeze" rotate="auto" path={ROUTE} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.5 0 0.8 0.6" />
                  <path transform="scale(.55)" d="M3 0L-1.4 -1.1L-2.2 -3.6L-3 -3.6L-2.6 -1.2L-5 -0.6L-5.2 -1.6L-6 -1.6L-5.6 0L-6 1.6L-5.2 1.6L-5 0.6L-2.6 1.2L-3 3.6L-2.2 3.6L-1.4 1.1Z" fill="#fff6dc" /></g>
              </svg>
              <span className="fl-lbl london">London</span>
              <span className="fl-lbl chennai">to Chennai ›</span>
            </div>
          </div>
        )}
        {p >= GLOBE_AT - 0.04 && (
          <div className="fl-layer" style={{ opacity: ramp(p, GLOBE_AT - 0.02, GLOBE_AT + 0.1) }}>
            {WEBGL2 ? <Globe3D progress={globeP} /> : <Globe progress={globeP} />}
          </div>
        )}
        <div className="glare" />
        <div className="shade" />
      </div>
      <p className="hud">
        <span><b>{fmt(p > 0.94 ? 38000 * ((1 - p) / 0.06) : 38000 * ramp(p, 0.3, 0.5))}</b> ft</span>
        <span><b>{p >= 1 ? '0' : fmt(890 * ramp(p, 0.14, 0.34))}</b> km/h</span>
        <span><b>{fmt(KM * (1 - progress.current))}</b> km to go</span>
      </p>
      <p className="eta">{p < 1 ? `${left} hours to go...` : 'Chennai, here I come.'}</p>
      <div className="land">
        {p >= 1 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <button className="big" onClick={onLand}>Land in Chennai ✈️</button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
