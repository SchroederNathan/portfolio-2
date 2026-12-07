import { NextResponse } from "next/server";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
};

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Spotify credentials not configured");
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to refresh access token");
  }

  const data = await response.json();
  const expiresInSec = typeof data.expires_in === "number" ? data.expires_in : 3600;
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Math.max(expiresInSec - 60, 60) * 1000,
  };
  return data.access_token;
}

export async function GET() {
  try {
    const accessToken = await getAccessToken();

    const topTracksRes = await fetch(
      "https://api.spotify.com/v1/me/top/tracks?time_range=short_term&limit=1",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        next: { revalidate: 3600 },
      },
    );

    if (!topTracksRes.ok) {
      if (topTracksRes.status === 401) {
        cachedToken = null;
      }
      throw new Error("Failed to fetch top tracks");
    }

    const topTracks = await topTracksRes.json();

    if (!topTracks.items || topTracks.items.length === 0) {
      throw new Error("No top track found");
    }

    const track = topTracks.items[0];
    const trackName = track.name;
    const artistName = track.artists
      .map((a: { name: string }) => a.name)
      .join(", ");
    const searchQuery = `${trackName} ${artistName}`;

    const itunesRes = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&entity=musicTrack&limit=1`,
      { next: { revalidate: 3600 } },
    );

    if (!itunesRes.ok) {
      throw new Error("Failed to search iTunes");
    }

    const itunesData = await itunesRes.json();

    if (itunesData.resultCount === 0 || !itunesData.results[0]) {
      return NextResponse.json(
        {
          name: trackName,
          artist: artistName,
          album: track.album.name,
          artwork: track.album.images[0]?.url || "",
          preview_url: track.preview_url,
          itunes_url: null,
          source: "spotify",
        },
        { headers: CACHE_HEADERS },
      );
    }

    const itunesTrack = itunesData.results[0];
    const highResArtwork = itunesTrack.artworkUrl100.replace(
      "100x100",
      "600x600",
    );

    return NextResponse.json(
      {
        id: itunesTrack.trackId,
        name: itunesTrack.trackName,
        artist: itunesTrack.artistName,
        album: itunesTrack.collectionName,
        artwork: highResArtwork,
        preview_url: itunesTrack.previewUrl,
        itunes_url: itunesTrack.trackViewUrl,
        source: "spotify-top",
      },
      { headers: CACHE_HEADERS },
    );
  } catch (error) {
    console.error("Top track API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch top track",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
