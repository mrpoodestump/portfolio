import React from 'react'

import './styles/Node.css'

const Node = (props) => {
    //destructure props
    const {
        col,
        isFinish,
        isStart,
        isWall,
        onMouseDown,
        onMouseEnter,
        row,
        onMouseUp,
    } = props;

    const extraClassName = isFinish
        ? 'node-finish'
        : isStart
        ? 'node-start'
        : isWall
        ? 'node-wall'
        : ''
        
    return (
        <div 
            id = {`node-${row}-${col}`}
            className = {`node ${extraClassName}`}
            onMouseDown={() => onMouseDown(row, col)}
            onMouseEnter={() => onMouseEnter(row, col)}
            onMouseUp={() => onMouseUp()}
        >
            
            
        </div>
    )
}

export default Node
