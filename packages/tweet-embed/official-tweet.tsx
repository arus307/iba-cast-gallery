'use client'

import { useEffect, useRef, useState } from 'react'

type Widgets = {
  createTweet(id: string, container: HTMLElement, options: { lang: string; dnt: boolean; theme: 'light' | 'dark' }): Promise<HTMLElement | undefined>
}

type WidgetWindow = Window & { twttr?: { widgets?: Widgets } }
let pendingWidgets: Promise<Widgets> | undefined

function loadWidgets() {
  const widgetWindow = window as WidgetWindow
  if (widgetWindow.twttr?.widgets) return Promise.resolve(widgetWindow.twttr.widgets)

  if (!pendingWidgets) {
    const script = document.createElement('script')
    script.src = 'https://platform.twitter.com/widgets.js'
    script.async = true
    pendingWidgets = new Promise<Widgets>((resolve, reject) => {
      script.onload = () => {
        const widgets = widgetWindow.twttr?.widgets
        if (widgets) resolve(widgets)
        else reject(new Error('Xウィジェットを初期化できませんでした'))
      }
      script.onerror = () => reject(new Error('Xウィジェットを読み込めませんでした'))
      document.head.appendChild(script)
    }).catch((error) => {
      pendingWidgets = undefined
      script.remove()
      throw error
    })
  }
  return pendingWidgets
}

export function OfficialTweet({ id }: { id: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [renderedId, setRenderedId] = useState<string>()

  useEffect(() => {
    // 非同期の描画先を投稿ごとに分け、切り替え後のカードへの書き込みを防ぐ。
    const container = document.createElement('div')
    host.current?.appendChild(container)
    loadWidgets().then(async (widgets) => {
      if (!container.isConnected) return
      const embed = await widgets.createTweet(id, container, { lang: 'ja', dnt: true, theme: 'dark' })
      if (embed && container.isConnected) setRenderedId(id)
    }).catch(() => {
      // ウィジェットがブロックされた場合も投稿リンクから開ける。
    })
    return () => container.remove()
  }, [id])

  return <>
    <div ref={host} />
    {renderedId !== id && (
      <a href={`https://x.com/i/status/${encodeURIComponent(id)}`} target="_blank" rel="noopener noreferrer">
        Xで投稿を見る
      </a>
    )}
  </>
}
