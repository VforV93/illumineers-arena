import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AliceWellReadWhisper extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '36_WSP',
            internalName: 'alice_well-read whisper'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[MYSTICAL INSIGHT] Whenever this character quests, put all cards from under her into your hand.',
            immediateEffect: AbilityHelper.immediateEffects.moveSpecificCard((context) => ({
                target: context.source.underZone?.getCards() ?? []
            }))
        });
    }
}
