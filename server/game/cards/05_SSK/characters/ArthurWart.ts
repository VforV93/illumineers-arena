import { CharacterCard } from '../../../core/card/CharacterCard';


export default class ArthurWart extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '190_SSK',
            internalName: 'arthur_wart',
        };
    }
}
