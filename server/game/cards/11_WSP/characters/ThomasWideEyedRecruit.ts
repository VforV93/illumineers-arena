import { CharacterCard } from '../../../core/card/CharacterCard';


export default class ThomasWideEyedRecruit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_WSP',
            internalName: 'thomas_wide-eyed recruit',
        };
    }
}
