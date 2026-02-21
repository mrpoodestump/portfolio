import React, {useEffect, useState} from 'react'
import SortBars from '../mergeSort/SortBars'
import '../styles/MergeSort.css'

const MergeSortContainer = () => {
    const [state, setState] = useState({
        array: [],
        key: true,
    })

    useEffect(()=>{
        generateArray(100)
    }, [state.key])

    const generateArray = (max)=>{
        const array = [];
        for(let i = 0; i < max; i++){
            array.push(Math.floor(Math.random() * (max)));
        }
        setState({...state, array: array});
    }

    const resetBars = (key) => {
        setState({...state, key: !key})
    }

    const resetButton = () => {
        return (
            <button className="demo-btn" onClick={() => resetBars(state.key)}>Reset</button>
        )
    }

    return (
        <div className="sort-container-wrapper">
            <SortBars resetbutton={resetButton} state={state} />
        </div>
    )
}

export default MergeSortContainer
