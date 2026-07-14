import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Temporary Red Panda Shift> 2 {I} (You may pay 2 {I} to play this on top of one of your Red Panda characters. At the end of your turn, remove all damage from this character and return only this card to your hand.)

export default class SunYeeRedPandaSpirit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '119_ATV',
            internalName: 'sun yee_red panda spirit',
        };
    }
}
