import { CharacterCard } from '../../../core/card/CharacterCard';


export default class GoofyKnightForADay extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '180_ROF',
            internalName: 'goofy_knight for a day',
        };
    }
}
