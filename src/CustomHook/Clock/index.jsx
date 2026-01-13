import { useEffect, useState } from "react";


const Clock = () => {
    const getNowDateTime = () => {
        return new Date().toLocaleDateString() + " " +
            new Date().toLocaleTimeString();
    }

    const [currentTime, setCurrentTime] = useState(getNowDateTime());

    useEffect(() => {
        const intervalId = setInterval(() => {
            setCurrentTime(getNowDateTime());
        }, 1000);

        return () => clearInterval(intervalId);
    }, []);

    return <span>{currentTime}</span>;
}

export default Clock

