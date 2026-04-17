import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Double Transplant\ During your turn, when this character is banished, each opponent loses 1 lore and you gain 1 lore.
// flavor_text: "The first step of her transformation is complete." —Sid

export default class PterodactylJanieDollSidSToy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '128_WIL',
            internalName: 'pterodactyl janie doll_sid\'s toy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Double Transplant] During your turn, when this character is banished, each opponent loses 1 <LORE> and you gain 1 <LORE>.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    context.source.owner === context.game.actionPhaseActivePlayer,
            },
            immediateEffect: AbilityHelper.immediateEffects.simultaneous((context) => [
                AbilityHelper.immediateEffects.gainLore({ loreAmount: -1, type: GainLoreType.Other, target: context.player.opponent }),
                AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
            ]),
        });
    }
}
