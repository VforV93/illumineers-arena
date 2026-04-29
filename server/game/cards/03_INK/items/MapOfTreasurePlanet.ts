import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: KEY TO THE PORTAL — You pay 1 less for the next location you play this turn. SHOW THE WAY You pay 1 less to move your characters to a location.
// flavor_text: Gentlemen, this must be kept under lock and key.%—Captain Amelia

export default class MapOfTreasurePlanet extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '201_INK',
            internalName: 'map of treasure planet',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[KEY TO THE PORTAL] <EXERT> — You pay 1 less for the next location you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next location played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Location,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });

        registrar.addConstantAbility({
            title: '[SHOW THE WAY] You pay 1 less to move your characters to a location.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.zoneName === ZoneName.Character,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 0,
                moveCost: -1,
                singerValue: 0,
            }),
        });
    }
}
