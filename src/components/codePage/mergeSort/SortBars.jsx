import React, {useRef} from 'react'
import mergesort from './mergesort'
import quicksort from '../quickSort/quickSort'

const SortBars = ({state, resetbutton}) => {
    const divHeight = 500;
    const disableButton = useRef(false)

    const getLargestElement = () => {
        let largestValue = 0;
        for(let i = 0; i < state.array.length; i++){
            if(state.array[i] > largestValue){
                largestValue = state.array[i];
            }
        }
        return largestValue;
    }

    const quickSortAnimation = () => {
        disableButton.current = true;
        const animations = quicksort(state.array)
        const arrayBars = document.getElementsByClassName('array-bar')
        for(let i = 0; i < animations.length; i++){
            const [barIndex, newHeight] = animations[i];
            const barStyle = arrayBars[barIndex].style;
            setTimeout(() => {
                barStyle.height = `${Math.floor(((newHeight * (divHeight/getLargestElement()))/divHeight) * 100)}%`;
            }, i * 5)
        }
    }

    const mergeSortAnimation = () => {
        disableButton.current = true;
        const animations = mergesort(state.array);
        const arrayBars = document.getElementsByClassName('array-bar');
        for(let i = 0; i < animations.length; i++){
            setTimeout(() => {
                const [barOneIdx, newHeight] = animations[i]
                const barOneStyle = arrayBars[barOneIdx].style;
                barOneStyle.height = `${Math.floor(((newHeight * (divHeight/getLargestElement()))/divHeight) * 100)}%`;
            }, i * 5)
        }
    }

    return (
        <>
            <div className="sort-controls">
                <h2>Sorting</h2>
                <div className="sort-buttons">
                    <button className="demo-btn" onClick={() => mergeSortAnimation()}>Merge Sort</button>
                    <button className="demo-btn" onClick={() => quickSortAnimation()}>Quick Sort</button>
                    {resetbutton()}
                </div>
                <p>
                    Click on Merge Sort or Quick Sort to sort the bars from shortest to tallest using each algorithm respectively.
                </p>
            </div>

            <div key={state.key} className="sort-bars-container">
                {state.array.map((element, i) =>
                    <div className='array-bar' key={i} style={{
                        height: `${Math.floor(((element * (divHeight/getLargestElement()))/divHeight) * 100)}%`,
                        flex: '1',
                        backgroundColor: 'var(--color-primary)',
                    }}>
                    </div>
                )}
            </div>
        </>
    )
}

export default SortBars
