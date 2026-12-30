// Which of the traced neurons can hear which: [from, to, micrometres of wire between them, places where they touch]. Found by looking for places where the one's sending thread passes within a hundredth of a millimetre of the other's receiving ones.
export const WIRES = [[0,1,902,3],[0,5,528,1],[0,6,1046,2],[0,7,1080,2],[1,0,667,6],[1,2,1113,1],[1,3,548,1],[1,4,540,2],[1,6,838,5],[2,5,270,2],[3,6,445,1],[4,0,488,6],[4,1,722,6],[4,2,784,6],[4,3,1053,6],[4,5,836,5],[5,0,804,6],[5,2,750,6],[7,8,730,5]];
// where each of them stands, in micrometres
export const SOMAS = [[-60,-330,0],[420,-60,60],[-430,250,-60],[820,330,-40],[120,330,-20],[-330,-40,50],[760,-420,0],[-840,-250,30],[-900,420,40]];
