import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JessieLivelyCowgirl extends CharacterCard {
    protected override getImplementationId () {
        return { id: '20_WIL', internalName: 'jessie_lively cowgirl' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Part of a Family] Whenever this character quests, if you have 2 or more other Toy characters in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Toy) }).length >= 2,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                }),
            })),
        });
        registrar.addTriggeredAbility({
            title: '[Yodel-ay-hee-hoo!] Whenever you pay 2 <INK_COST> or less to play a card, chosen opposing character gets -1 <STRENGTH> until the start of your next turn.',
            when: { onCardPlayed: (event, context) => event.card.controller === context.source.controller && (event.costs?.resources ?? 0) <= 2 },
            targetResolver: {
                cardTypeFilter: CardType.Character, controller: RelativePlayer.Opponent, zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                    targetPlayer: ctx.player,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
