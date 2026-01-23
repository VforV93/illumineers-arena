import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class StitchCarefreeSnowboarder extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '7_WSP',
            internalName: 'stitch_carefree snowboarder',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[BRING YOUR FRIENDS] Whenever this character quests, if you have 2 or more other characters in play, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().filter((card) => card !== context.source).length >= 2,
                onTrue: AbilityHelper.immediateEffects.draw(),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}