import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GameStateChangeRequired, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HUNNY POT Whenever this character quests, you may put a card from your hand into your inkwell facedown.
export default class WinnieThePoohHavingAThink extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '161_ROF',
            internalName: 'winnie the pooh_having a think',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HUNNY POT] Whenever this character quests, you may put a card from your hand into your inkwell facedown.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                immediateEffect: AbilityHelper.immediateEffects.inkCard(),
            }),
        });
    }
}
