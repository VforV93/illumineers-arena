import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Research & Development\ Robot characters get +1 {S} and +1 {W} while here. \Cheap Shot\ Once during your turn, whenever a character banishes another character in a challenge while here, you may deal 2 damage to chosen character.

export default class TheIslandOfNomanisanSyndromeSHeadquarters extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '204_WIL',
            internalName: 'the island of nomanisan_syndrome\'s headquarters',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Research & Development] Robot characters get +1 <STRENGTH> and +1 <WILLPOWER> while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source) &&
                card.hasSomeSubtype(Subtype.Robot),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 1, lore: 0, moveCost: 0, singerValue: 0 }),
        });

        registrar.addTriggeredAbility({
            title: '[Cheap Shot] Once during your turn, whenever a character banishes another character in a challenge while here, you may deal 2 damage to chosen character.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardBanished: (event, context) => {
                    const defeatingCard = DefeatCardSystem.defeatSourceCard(event);
                    return (
                        event.isDefeatedByAttacker &&
                        context.source.owner === context.game.actionPhaseActivePlayer &&
                        defeatingCard?.isCharacter() &&
                        defeatingCard.isInLocation(context.source) &&
                        event.defeatSource?.attack?.targets?.some((t) => t.isCharacter())
                    );
                },
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
        });
    }
}
