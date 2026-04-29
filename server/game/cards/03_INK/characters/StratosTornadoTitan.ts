import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) CYCLONE — Gain lore equal to the number of Titan characters you have in play.
// flavor_text: Blow Zeus away!

export default class StratosTornadoTitan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_INK',
            internalName: 'stratos_tornado titan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[CYCLONE] — Gain lore equal to the number of Titan characters you have in play.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: context.player.getPlayCharacters({ condition: (c) => c.hasSomeSubtype(Subtype.Titian) }).length,
                type: GainLoreType.Other,
            })),
        });
    }
}
