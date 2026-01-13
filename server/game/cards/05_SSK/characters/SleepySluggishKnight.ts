import { CharacterCard } from '../../../core/card/CharacterCard';


export default class SleepySluggishKnight extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '177_SSK',
            internalName: 'sleepy_sluggish knight',
        };
    }
}
