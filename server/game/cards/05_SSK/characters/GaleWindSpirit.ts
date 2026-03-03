// rules_text: RECURRING GUST When this character is banished in a challenge, return this card to your hand.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

export default class GaleWindSpirit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '42_SSK',
            internalName: 'gale_wind spirit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[RECURRING GUST] When this character is banished in a challenge, return this card to your hand.',
            when: {
                onCardBanished: (event, context) => event.card === context.source && event.isDefeatedByAttacker && event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
        });
    }
}
