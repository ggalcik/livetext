import { useEffect, type CSSProperties } from 'react';
import type { BlipProps } from './types';
import chimeAudio from './assets/the_more_you_know.m4a';
import './TheMoreYouKnow.css';

const SPARKS = Array.from({ length: 24 }, (_, i) => ({
    '--spark-delay': `${-i * 0.137}s`,
    '--spark-y': `${((i * 37) % 100) - 50}%`,
    '--spark-size': `${3 + (i % 4) * 2}px`,
    '--spark-color': ['#ff707e', '#ffb858', '#fff6a2', '#79e9df', '#99b8ff'][i % 5],
}) as CSSProperties);

export default function TheMoreYouKnow({ endBlip, variant }: BlipProps) {
    useEffect(() => {
        if (variant === 'Silent') return;
        const audio = new Audio(chimeAudio);
        void audio.play().catch((error) => {
            console.warn('Could not play The More You Know audio:', error);
        });
        return () => {
            audio.pause();
            audio.currentTime = 0;
        };
    }, [variant]);

    return (
        <div className={`more-you-know${variant === 'Space' ? ' more-you-know--space' : ''}`}
            role="img" aria-label="The More You Know: a shooting star with a rainbow trail">
            <div className="more-you-know__flight" onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && event.animationName === 'myk-flight') endBlip();
            }}>
                <div className="more-you-know__trail" aria-hidden="true">
                    <div className="more-you-know__ribbons" />
                    {SPARKS.map((style, i) => <i key={i} className="more-you-know__spark" style={style} />)}
                </div>
                <div className="more-you-know__title" aria-hidden="true">
                    <span>The More</span><span>You Know</span>
                </div>
                <div className="more-you-know__star" aria-hidden="true">
                    <svg viewBox="0 0 100 100" className="more-you-know__star-shape">
                        <polygon points="50,3 61,36 95,36 68,57 79,92 50,72 21,92 32,57 5,36 39,36"
                            vectorEffect="non-scaling-stroke" strokeWidth="4" strokeLinejoin="round" />
                    </svg>
                </div>
            </div>
        </div>
    );
}
