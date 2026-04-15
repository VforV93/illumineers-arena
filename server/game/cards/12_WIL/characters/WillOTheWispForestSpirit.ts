import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

export default class WillOTheWispForestSpirit extends CharacterCard {
    protected override getImplementationId () {
        return { id: '47_WIL', internalName: 'will o\' the wisp_forest spirit' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Come On Out] When this character is banished in a challenge, you may return this card to your hand.',
            optional: true,
            when: { onCardBanished: (event, context) => event.card === context.source && event.defeatSource?.type === DefeatSourceType.Attack },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
        });
    }
}
