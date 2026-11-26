import { useEffect, type CSSProperties } from 'react';
import type { BlipProps } from './types';
import chimeAudio from './assets/the_more_you_know.m4a';
import brokenChimeAudio from './assets/the_less_you_know.mp3';
import crashAudio from './assets/the_less_you_know_crash.mp3';
import './TheMoreYouKnow.css';

const SPARKS = Array.from({ length: 24 }, (_, i) => ({
    '--spark-delay': `${-i * 0.137}s`,
    '--spark-y': `${((i * 37) % 100) - 50}%`,
    '--spark-size': `${3 + (i % 4) * 2}px`,
    '--spark-color': ['#ff707e', '#ffb858', '#fff6a2', '#79e9df', '#99b8ff'][i % 5],
}) as CSSProperties);

// Match the bright changes in myk-faulty-light; each shower fires only once.
const ELECTRIC_SPARKS = [0.23, 0.35, 0.39, 0.62, 0.82].flatMap((flash, burst) =>
    Array.from({ length: 9 }, (_, i) => ({
        '--electric-delay': `calc(var(--myk-duration) * ${flash} + ${i * 0.009}s)`,
        '--electric-duration': `${0.65 + ((i * 3 + burst) % 6) * 0.09}s`,
        '--electric-x': `${(i - 4) * 1.6}cqw`,
        '--electric-y': `${12 + ((i * 7 + burst) % 12)}cqw`,
        '--electric-angle': `${(i - 4) * -13}deg`,
        '--electric-origin': `${36 + ((i * 11 + burst * 7) % 29)}%`,
    }) as CSSProperties)
);

export default function TheMoreYouKnow({ endBlip, variant }: BlipProps) {
    const broken = variant === 'Broken';
    useEffect(() => {
        if (variant === 'Silent') return;
        const audio = new Audio(broken ? brokenChimeAudio : chimeAudio);
        audio.volume = 0.4;
        void audio.play().catch((error) => {
            console.warn('Could not play The More You Know audio:', error);
        });
        return () => {
            audio.pause();
            audio.currentTime = 0;
        };
    }, [variant, broken]);

    useEffect(() => {
        if (!broken) return;
        const audio = new Audio(crashAudio);
        audio.preload = 'auto';
        audio.volume = 0.4;
        const timeout = window.setTimeout(() => {
            void audio.play().catch((error) => {
                console.warn('Could not play The Less You Know crash:', error);
            });
        }, 4300);
        return () => {
            window.clearTimeout(timeout);
            audio.pause();
            audio.currentTime = 0;
        };
    }, [broken]);

    return (
        <div className={`more-you-know${variant === 'Space' ? ' more-you-know--space' : ''}${broken ? ' more-you-know--broken' : ''}`}
            role="img" aria-label={broken ? 'The Less You Know: a malfunctioning shooting star' : 'The More You Know: a shooting star with a rainbow trail'}>
            <div className="more-you-know__flight" onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && ['myk-flight', 'myk-broken-flight'].includes(event.animationName)) endBlip();
            }}>
                <div className="more-you-know__trail" aria-hidden="true">
                    <div className="more-you-know__ribbons" />
                    {SPARKS.map((style, i) => <i key={i} className="more-you-know__spark" style={style} />)}
                </div>
                <div className="more-you-know__title" aria-hidden="true">
                    <span>The {broken ? 'Less' : 'More'}</span>
                    <span>{broken ? <>You <b className="more-you-know__broken-know">Know</b></> : 'You Know'}</span>
                </div>
                <div className="more-you-know__star" aria-hidden="true">
                    <svg viewBox="0 0 100 100" className="more-you-know__star-shape">
                        <polygon points={broken
                            ? '47,8 60,38 94,32 69,57 83,88 49,72 26,94 32,57 7,39 38,37'
                            : '50,3 61,36 95,36 68,57 79,92 50,72 21,92 32,57 5,36 39,36'}
                            vectorEffect="non-scaling-stroke" strokeWidth="4" strokeLinejoin="round" />
                    </svg>
                    {broken && ELECTRIC_SPARKS.map((style, i) => (
                        <i key={i} className="more-you-know__electric-spark" style={style} />
                    ))}
                </div>
            </div>
        </div>
    );
}
