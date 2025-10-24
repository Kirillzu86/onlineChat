import React from 'react';
import cl from './messange.module.css';

const Messange = ({ mess }) => {
    if (!mess) return null;
    return (
        <div className={cl.messange}>

            <div>
                <p className={cl.person}>{mess.username}</p>
                <div className={cl.text}>
                    {mess.message}
                </div>
            </div>

        </div>
    );
}
export default Messange;