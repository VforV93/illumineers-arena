import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { TriggeredAbilityContext } from '../../../core/ability/TriggeredAbilityContext';
import type { ICharacterAbilityRegistar, ICharacterCard } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MorganaMacawberReformedSpellcaster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_WSP',
            internalName: 'morgana macawber_reformed spellcaster'
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[JUST FOR YOU] When you play this character, you may choose an opposing character and move 1 damage from each other character to them.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move 1 damage from each other character to that character.',
                thenCondition: () => ifYouDoContext.target.length > 0,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const chosenCharacter = ifYouDoContext.target;

                    const allCharacters = context.game.getPlayers().flatMap((player) =>
                        player.getPlayCharacters()
                    ) as ICharacterCard[];

                    const otherCharactersWithDamage = allCharacters.filter((card) =>
                        card.uuid !== chosenCharacter.uuid && card.damage > 0
                    );

                    if (otherCharactersWithDamage.length === 0) {
                        return [];
                    }

                    const healEffects = otherCharactersWithDamage.map((card) =>
                        AbilityHelper.immediateEffects.heal<TriggeredAbilityContext<this>>({
                            target: card,
                            amount: 1
                        })
                    );

                    const damageEffect = AbilityHelper.immediateEffects.damageCounter<TriggeredAbilityContext<this>>({
                        type: DamageCounterType.Move,
                        amount: otherCharactersWithDamage.length,
                        target: chosenCharacter
                    });

                    return [...healEffects, damageEffect];
                })
            })
        });
    }
}
