
export default function animations(array) {
    let animation = []; 
    let l = 0; 
    let h = array.length; 
    quickSort(array, l, h, animation)
    return animation; 
}


function quickSort(array, l, h, animation) {
    if(l < h){
        let j = partition(array, l, h, animation); 
        quickSort(array, l , j, animation); 
        quickSort(array, j + 1, h, animation); 
    }
}

function swap(i, j, array){
    let temp = array[i]; 
    array[i] = array[j]
    array[j] = temp; 
}



function partition(array, l, h, animation) {
    let pivot = array[l]
    let i = l; 
    let j = h; 

    while(i < j ){
        do{
            i++; 
        } while(array[i] <= pivot); 
        do {
            j--; 
        } while(array[j] > pivot); 

        if(i < j){
            animation.push([i, array[j]])
            animation.push([j, array[i]])
            swap(i, j, array)
            //position i and height of div at position j
           
        }
    }
    animation.push([l, array[j]])
    animation.push([j, array[l]])
    swap(l, j, array)
    
    return j; 
}


