import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageCounterType, EventName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: INSUBORDINATION! Whenever you play a Floodborn character, deal 1 damage to each opposing character.
// flavor_text: We can confirm the ink flood was caused by an explosion. We have it under control—now clear the area.

export default class ChiefBogoRespectedOfficer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '175_ROF',
            internalName: 'chief bogo_respected officer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[INSUBORDINATION!] Whenever you play a Floodborn character, deal 1 damage to each opposing character.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn),
            },
            immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => ({
                type: DamageCounterType.Add,
                amount: 1,
                target: context.player.opponent.getPlayCharacters(),
            })),
        });
    }
}
