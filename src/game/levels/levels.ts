import type { LevelDefinition } from './types'; export const LEVELS:LevelDefinition[]=[
{id:'stage-1',title:'한 칸 더',learningGoal:'하나 더하면 다음 수',worldWidth:1000,startValue:1,challenge:{type:'add-one',target:3},collectibles:[1,1]},
{id:'stage-2',title:'숫자 친구를 찾아요',learningGoal:'같은 수량 찾기',worldWidth:1100,startValue:2,challenge:{type:'quantity-match',target:4,choices:[3,4,5]},collectibles:[]},
{id:'stage-3',title:'숫자 퍼레이드',learningGoal:'1부터 10 순서',worldWidth:1200,startValue:3,challenge:{type:'sequence',sequence:[1,2,3,4,5]},collectibles:[1,1,1]},
{id:'stage-4',title:'다섯과 친구들',learningGoal:'5와 더 많은 칸',worldWidth:1300,startValue:5,challenge:{type:'five-and-more',target:10},collectibles:[1,1,1,1,1]},
{id:'stage-5',title:'열 칸 다리',learningGoal:'둘을 합쳐 10',worldWidth:1100,startValue:5,challenge:{type:'make-ten',pairs:[[5,5],[4,6],[3,7],[2,8],[1,9]]},collectibles:[1,1]},
{id:'stage-6',title:'큰 숫자 축제',learningGoal:'11부터 20 만나기',worldWidth:1400,startValue:10,challenge:{type:'festival',meet:3},collectibles:[1,1,1]}];
