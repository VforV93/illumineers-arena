import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Floodborn Shift> 7 {I} (You may pay 7 {I} to play this on top of one of your Floodborn characters.) \Saturate\ Your other exerted Floodborn characters gain <Bodyguard>. \Hostile Swarm\ During an opponent's turn, whenever one of your Floodborn characters is banished, deal 1 damage to each opposing character.

export default class TheVineToweringStalk extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '197_ATV',
            internalName: 'the vine_towering stalk',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Saturate] Your other exerted Floodborn characters gain Bodyguard.',
            matchTarget: (card, context) =>
                card !== context.source &&
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Floodborn) &&
                card.exerted,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Bodyguard),
        });

        registrar.addTriggeredAbility({
            title: '[Hostile Swarm] During an opponent\'s turn, whenever one of your Floodborn characters is banished, deal 1 damage to each opposing character.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner !== context.game.actionPhaseActivePlayer &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn) &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                amount: 1,
                target: context.player.opponent.getPlayCharacters(),
            })),
        });
    }
}
