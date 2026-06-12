'use client'
import { Component, type ReactNode } from 'react'
// If the code-split globe chunk or the globe itself throws, render nothing —
// the hero poster behind it stays visible (spec: don't break live).
export class GlobeErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}
