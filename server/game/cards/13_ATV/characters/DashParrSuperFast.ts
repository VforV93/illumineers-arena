import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Dash Parr.) <Evasive> (Only characters with Evasive can challenge this character.) \Follow Me!\ Whenever this character quests, you may reveal the top card of your deck. If you do, you may play it. Otherwise, put it into your discard. (You pay all costs.)

export default class DashParrSuperFast extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_ATV',
            internalName: 'dash parr_super fast',
        };
    }
}
