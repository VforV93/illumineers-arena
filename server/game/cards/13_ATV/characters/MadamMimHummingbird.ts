import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) \Just How I Like It\ All cards in your hand count as having {C}.

export default class MadamMimHummingbird extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '86_ATV',
            internalName: 'madam mim_hummingbird',
        };
    }
}
