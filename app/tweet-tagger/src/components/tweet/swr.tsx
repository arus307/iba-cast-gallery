'use client'

import { OfficialTweet } from '@iba-cast-gallery/tweet-embed'
import { TweetContainer } from './twitter-theme/tweet-container'
import { TweetCastTags } from './twitter-theme/tweet-cast-tags'
import { type ReactNode } from 'react'
import {
  EmbeddedTweet,
  TweetNotFound,
  TweetSkeleton,
  type TwitterComponents,
} from './twitter-theme/components'
import { type TweetCoreProps } from './utils'
import { useTweet } from 'react-tweet'
import type { CastChipCast } from "components/CastChip";

export type TweetProps = Omit<TweetCoreProps, 'id'> & {
  fallback?: ReactNode
  components?: TwitterComponents
  fetchOptions?: RequestInit
  taggedCasts: CastChipCast[];
} & (
    | {
        id: string
        apiUrl?: string
      }
    | {
        id?: string
        apiUrl: string | undefined
      }
  )

export const Tweet = ({
  id,
  apiUrl,
  fallback = <TweetSkeleton />,
  components,
  fetchOptions,
  onError,
  taggedCasts,
}: TweetProps) => {
  const { data, error, isLoading } = useTweet(id, apiUrl, fetchOptions)

  if (isLoading) return fallback
  if (error || !data) {
    const failure = onError ? onError(error) : error
    if (id && /^\d+$/.test(id) && !components?.TweetNotFound) {
      return (
        <TweetContainer dataTestId={`tweet-container-${id}`}>
          <OfficialTweet key={id} id={id} />
          <TweetCastTags taggedCasts={taggedCasts} />
        </TweetContainer>
      )
    }
    const NotFound = components?.TweetNotFound || TweetNotFound
    return <NotFound error={failure} />
  }

  return <EmbeddedTweet tweet={data} components={components} taggedCasts={taggedCasts}/>
}
