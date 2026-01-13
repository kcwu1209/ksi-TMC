import { useState, useEffect } from 'react';

export function useSingleAndDoubleClick(actionSimpleClick, actionDoubleClick, delay = 150) {
    const [click, setClick] = useState(0);

    useEffect(() => {
        if (click === 1) actionSimpleClick();
        const timer = setTimeout(() => {
            // simple click
            // the duration between this click and the previous one
            // is less than the value of delay = double-click
            if (click === 2) actionDoubleClick();
            setClick(0);
        }, delay);



        return () => clearTimeout(timer);
        
    }, [click]);

    return () => setClick(prev => prev + 1);
}