import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Clever Trick\ Whenever one of your Floodborn characters is challenged, the challenging player chooses and discards a card.
// flavor_text: The replicas the vine created glowed with an infusion of mixed ink.

export default class PeterPanCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_ATV',
            internalName: 'peter pan_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Clever Trick] Whenever one of your Floodborn characters is challenged, the challenging player chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.some((t) => t.isCharacter() && t.hasSomeSubtype(Subtype.Floodborn) && t.controller === context.source.controller),
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1,
            })),
        });
    }
}
