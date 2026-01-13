import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import { Tooltip } from 'react-tooltip'
import { useId } from 'react';
import PropTypes from 'prop-types';

/**
 * error 傳入 react hook form   fieldState的error
 * @param {*} param0 
 * @returns 
 */
const ErrorIcon = ({ error }) => {
    let id = useId();
    return (
        <>
            {error && (
                <>
                    <FontAwesomeIcon icon={faTriangleExclamation} className='text-red-600 text-lg'
                        data-tooltip-id={id}
                        data-tooltip-content={error.message}
                        data-tooltip-place="right"

                    />
                    <Tooltip id={id} style={{
                        zIndex: 50,
                        backgroundColor: "red",
                        color: "white",
                    }} />
                </>
            )}
        </>
    );
};


ErrorIcon.prototype = {
    error: PropTypes.any
}

export { ErrorIcon }