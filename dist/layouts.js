// Each letter has its own origin on a deck. Within a letter, a course is one
// brick high. The smooth tiles and nine-stud pads are a third of a course.
// An optional fourth value sets a piece back from the letter's front face, so it
// stays hidden behind nearer bricks in the front view.
function letterAt(left, deckHeight, z){
  return (column, course, width, back=0) => ({x:left+column, y:deckHeight+course, z:z+back, width, letterX:left});
}
const H=letterAt(-16,6,2), upperA=letterAt(-10,6,6), firstP=letterAt(-2,6,3);
const secondP=letterAt(4,6,7), upperY=letterAt(11,6,4);
const B=letterAt(-14,0,-5), D=letterAt(-7,0,-3), lowerA=letterAt(0,0,-6), lowerY=letterAt(9,0,-4);

// Read in decimal order. Each entry gives the column, course, and footprint
// width across the front. The rest of the footprint extends toward the back.
const birthdayDigits = "141592653589793238462643383279502884197169399375105820974944592307816406286208998";
const layout = {
  message: "HAPPY BDAY",
  places: [
    H(3, 0, 1), lowerA(5, 0, 1), lowerA(0, 0, 1), D(0, 0, 3),
    lowerY(1, 0, 3), lowerA(4, 1, 2), lowerA(0, 1, 2), lowerA(3, 2, 3),
    upperA(5, 0, 1), lowerA(0, 2, 3), D(2, 1, 2), lowerY(1, 1/3, 3),
    B(0, 0, 4), upperY(1, 0, 3), D(0, 1, 1), H(3, 1, 1),
    H(0, 0, 1), upperA(4, 1, 2), H(0, 1, 1), B(3, 1, 2),
    firstP(0, 0, 2), D(3, 2, 2), upperA(0, 0, 1), D(0, 2, 1),
    B(0, 1, 1), firstP(0, 1, 2), D(0, 3, 1), D(2, 3, 2),
    H(0, 2, 4), upperY(1, 1/3, 3), upperA(3, 2, 3), lowerY(1, 0, 1, 3),
    upperA(0, 1, 2), secondP(0, 0, 2), secondP(0, 1, 2), lowerY(2, 2/3, 1),
    H(0, 3, 1), D(0, 4, 3), firstP(0, 2, 4), firstP(0, 3, 1),
    firstP(2, 3, 2), D(0, 13/3, 3), H(3, 3, 1), firstP(0, 4, 3),
    firstP(0, 13/3, 3), H(0, 4, 1), B(0, 2, 4), upperA(0, 2, 3),
    B(0, 3, 1), firstP(0, 3, 1, 3), lowerY(1, 5/3, 3), B(2, 3, 2),
    upperA(1, 3, 1), upperY(1, 0, 1, 3), D(0, 14/3, 3), secondP(0, 2, 4),
    upperA(4, 3, 1), B(0, 4, 3), secondP(0, 3, 1), upperY(2, 2/3, 1),
    upperY(1, 5/3, 3), B(0, 13/3, 3), lowerY(3, 8/3, 2), lowerA(4, 3, 1),
    B(2, 4, 1, 3), upperA(1, 4, 4), upperY(3, 8/3, 2), lowerA(1, 3, 1),
    upperY(4, 11/3, 2), H(3, 4, 1), H(0, 3, 1, 3), upperY(0, 8/3, 2),
    secondP(2, 3, 2), lowerY(4, 11/3, 2), lowerY(0, 8/3, 2), upperY(-1, 11/3, 2),
    upperY(0, 11/3, 1, 1), lowerY(-1, 11/3, 2), secondP(0, 4, 3), secondP(0, 13/3, 3),
    lowerA(1, 4, 4)
  ]
};
